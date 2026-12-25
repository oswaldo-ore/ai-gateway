import env from '#start/env'
import { test } from '@japa/runner'
import { DateTime } from 'luxon'
import { randomUUID } from 'node:crypto'
import { AgentReplyStatus } from '../../../src/modules/ai/application/enums/agent_reply_status.enum.js'
import type { AgentToolDispatchInput } from '../../../src/modules/ai/application/types/agent_tool_dispatch_input.type.js'
import { MastraAgentAdapter } from '../../../src/modules/ai/infrastructure/adapters/mastra_agent.adapter.js'

const endpointFingerprint = 'synthetic-endpoint-fingerprint'
const schema = {
  type: 'object' as const,
  properties: { value: { type: 'string' as const } },
  required: ['value'],
  additionalProperties: false,
}

test('Mastra dispatch is read-only eligible and approval is bound to the exact native call', async ({
  assert,
}) => {
  const schemaName = `mastra_dispatch_${randomUUID().replaceAll('-', '')}`
  const scope = {
    projectId: randomUUID(),
    channelIdentityId: randomUUID(),
    conversationId: randomUUID(),
    threadKey: randomUUID(),
  }
  const captured: AgentToolDispatchInput[] = []
  const runStatuses = new Map<string, 'limit' | 'uncertain'>()
  let nextStatus: 'limit' | 'uncertain' | null = null
  let blockedRunId: string | undefined
  const dispatch = {
    async runStatus(_projectId: string, _conversationId: string, runId: string) {
      if (nextStatus) {
        blockedRunId = runId
        const status = nextStatus
        nextStatus = null
        return status
      }
      return runStatuses.get(runId) ?? 'runnable'
    },
    async dispatch(input: AgentToolDispatchInput) {
      captured.push(input)
      return {
        fixture:
          input.tool.name === 'fixture_read'
            ? 'read-sanitized'
            : input.tool.name === 'fixture_followup_write'
              ? 'followup-sanitized'
              : 'approved-sanitized',
      }
    },
  }
  const adapterConfig = {
    id: `dispatch-${randomUUID()}`,
    host: env.get('DB_HOST'),
    port: env.get('DB_PORT'),
    user: env.get('DB_USER'),
    password: env.get('DB_PASSWORD'),
    database: env.get('DB_DATABASE'),
    schemaName,
  }
  const createAdapter = () =>
    new MastraAgentAdapter(
      adapterConfig,
      {
        model: { id: 'google/gemini-3.5-flash', apiKey: 'synthetic-dispatch-key' },
        available: true,
        provider: 'gemini',
        configuredModel: 'gemini-3.5-flash',
      },
      dispatch
    )
  let adapter = createAdapter()
  const originalFetch = globalThis.fetch
  const responses: ReadonlyArray<
    | Readonly<{ name: string; args: Readonly<{ value: string }> }>
    | Readonly<{
        calls: readonly Readonly<{ name: string; args: Readonly<{ value: string }> }>[]
      }>
    | Readonly<{ text: string }>
  > = [
    { name: 'fixture_read', args: { value: 'read' } },
    { text: 'read result interpreted' },
    { name: 'fixture_write', args: { value: 'write' } },
    { name: 'fixture_followup_write', args: { value: 'followup' } },
    { text: 'approved result interpreted' },
    {
      calls: [
        { name: 'fixture_write', args: { value: 'blocked-a' } },
        { name: 'fixture_read', args: { value: 'blocked-direct-sibling' } },
        { name: 'fixture_followup_write', args: { value: 'blocked-c' } },
      ],
    },
    { name: 'fixture_write', args: { value: 'uncertain' } },
  ]
  let responseIndex = 0
  const modelRequests: string[] = []
  globalThis.fetch = async (request, init) => {
    const intercepted = new Request(request, init)
    assert.equal(new URL(intercepted.url).hostname, 'generativelanguage.googleapis.com')
    modelRequests.push(await intercepted.clone().text())
    const response = responses[responseIndex++]
    if (!response) throw new Error('Synthetic model response sequence exhausted')
    const parts =
      'text' in response
        ? [{ text: response.text }]
        : 'calls' in response
          ? response.calls.map((call) => ({ functionCall: call }))
          : [{ functionCall: response }]
    const payload = {
      candidates: [{ content: { role: 'model', parts }, finishReason: 'STOP' }],
      usageMetadata: { promptTokenCount: 1, candidatesTokenCount: 1, totalTokenCount: 2 },
    }
    if (intercepted.url.includes(':streamGenerateContent')) {
      return new Response(`data: ${JSON.stringify(payload)}\n\n`, {
        headers: { 'content-type': 'text/event-stream' },
      })
    }
    return Response.json(payload)
  }
  const catalog = {
    endpointFingerprint,
    tools: [
      {
        name: 'fixture_read',
        inputSchema: schema,
        annotations: { readOnlyHint: true },
      },
      { name: 'fixture_write', inputSchema: schema },
      { name: 'fixture_followup_write', inputSchema: schema },
    ],
  }
  const config = { agentName: 'Synthetic', systemPrompt: 'Synthetic only', revision: 1 }
  try {
    const read = await adapter.reply({ scope, config, text: 'read', catalog })
    assert.deepEqual(read, { status: AgentReplyStatus.TEXT, text: 'read result interpreted' })
    assert.equal(captured.length, 1)
    assert.equal(captured[0]?.tool.name, 'fixture_read')
    assert.equal(captured[0]?.scope.projectId, scope.projectId)
    assert.include(modelRequests[1] ?? '', 'read-sanitized')

    const proposal = await adapter.reply({ scope, config, text: 'write', catalog })
    assert.equal(proposal.status, AgentReplyStatus.PROPOSAL)
    if (proposal.status !== AgentReplyStatus.PROPOSAL) return
    const grant = {
      runId: proposal.runId,
      toolCallId: proposal.toolCallId,
      expectedFingerprint: 'synthetic-verified-fingerprint',
      expiresAt: DateTime.utc().plus({ minutes: 1 }),
    }
    const wrong = await adapter.approve({
      scope,
      tool: catalog.tools[1]!,
      endpointFingerprint,
      catalog,
      config,
      runId: proposal.runId,
      toolCallId: 'wrong-native-call',
      arguments: proposal.args,
      approvalGrant: grant,
    })
    assert.notEqual(wrong.status, AgentReplyStatus.TEXT)
    assert.equal(captured.length, 1)
    const approvedFirst = await adapter.approve({
      scope,
      tool: catalog.tools[1]!,
      endpointFingerprint,
      catalog,
      config,
      runId: proposal.runId,
      toolCallId: proposal.toolCallId,
      arguments: proposal.args,
      approvalGrant: grant,
    })
    assert.equal(approvedFirst.status, AgentReplyStatus.PROPOSAL)
    if (approvedFirst.status !== AgentReplyStatus.PROPOSAL) return
    assert.equal(approvedFirst.runId, proposal.runId)
    assert.equal(approvedFirst.toolName, 'fixture_followup_write')
    assert.equal(captured.length, 2)
    assert.deepEqual(
      captured.map(({ tool }) => tool.name),
      ['fixture_read', 'fixture_write']
    )
    assert.equal(captured[1]?.runId, proposal.runId)
    assert.equal(captured[1]?.toolCallId, proposal.toolCallId)
    assert.equal(captured[1]?.approvalGrant?.expectedFingerprint, grant.expectedFingerprint)
    assert.include(modelRequests[3] ?? '', 'approved-sanitized')
    assert.equal(responseIndex, 4)

    await adapter.close()
    adapter = createAdapter()
    const followupGrant = {
      runId: approvedFirst.runId,
      toolCallId: approvedFirst.toolCallId,
      expectedFingerprint: 'synthetic-followup-fingerprint',
      expiresAt: DateTime.utc().plus({ minutes: 1 }),
    }
    const approvedSecond = await adapter.approve({
      scope,
      tool: catalog.tools[2]!,
      endpointFingerprint,
      catalog,
      config,
      runId: approvedFirst.runId,
      toolCallId: approvedFirst.toolCallId,
      arguments: approvedFirst.args,
      approvalGrant: followupGrant,
    })
    assert.deepEqual(approvedSecond, {
      status: AgentReplyStatus.TEXT,
      text: 'approved result interpreted',
    })
    assert.equal(captured.length, 3)
    assert.equal(captured[2]?.runId, approvedFirst.runId)
    assert.equal(captured[2]?.toolCallId, approvedFirst.toolCallId)
    assert.equal(captured[2]?.approvalGrant?.expectedFingerprint, followupGrant.expectedFingerprint)
    assert.include(modelRequests[4] ?? '', 'approved-sanitized')
    assert.include(modelRequests[4] ?? '', 'followup-sanitized')
    assert.equal(responseIndex, 5)

    nextStatus = 'limit'
    const beforeLimitRequest = modelRequests.length
    const capped = await adapter.reply({
      scope,
      config,
      text: 'blocked sibling calls',
      catalog,
    })
    assert.equal(capped.status, AgentReplyStatus.TEXT)
    if (capped.status !== AgentReplyStatus.TEXT) return
    assert.include(capped.text, 'límite')
    assert.isDefined(blockedRunId)
    assert.equal(captured.length, 3)
    assert.equal(modelRequests.length, beforeLimitRequest + 1)
    assert.isNull(await adapter.pending(scope))

    const uncertainProposal = await adapter.reply({
      scope,
      config,
      text: 'uncertain proposal',
      catalog,
    })
    assert.equal(uncertainProposal.status, AgentReplyStatus.PROPOSAL)
    if (uncertainProposal.status !== AgentReplyStatus.PROPOSAL) return
    runStatuses.set(uncertainProposal.runId, 'uncertain')
    const beforeUncertainApprove = modelRequests.length
    const uncertainReply = await adapter.approve({
      scope,
      tool: catalog.tools[1]!,
      endpointFingerprint,
      catalog,
      config,
      runId: uncertainProposal.runId,
      toolCallId: uncertainProposal.toolCallId,
      arguments: uncertainProposal.args,
      approvalGrant: {
        runId: uncertainProposal.runId,
        toolCallId: uncertainProposal.toolCallId,
        expectedFingerprint: 'synthetic-uncertain-fingerprint',
        expiresAt: DateTime.utc().plus({ minutes: 1 }),
      },
    })
    assert.equal(uncertainReply.status, AgentReplyStatus.TEXT)
    if (uncertainReply.status !== AgentReplyStatus.TEXT) return
    assert.include(uncertainReply.text, 'incierto')
    assert.equal(captured.length, 3)
    assert.equal(modelRequests.length, beforeUncertainApprove)
    assert.isNull(await adapter.pending(scope))
  } finally {
    globalThis.fetch = originalFetch
    await adapter.close()
  }
})
