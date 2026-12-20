import env from '#start/env'
import db from '@adonisjs/lucid/services/db'
import { Agent } from '@mastra/core/agent'
import { Mastra } from '@mastra/core/mastra'
import { RequestContext } from '@mastra/core/request-context'
import { createTool, validateToolInput } from '@mastra/core/tools'
import { toStandardSchema } from '@mastra/core/schema'
import { Memory } from '@mastra/memory'
import { PostgresStore } from '@mastra/pg'
import { test } from '@japa/runner'
import { createHash, randomUUID } from 'node:crypto'
import { DateTime } from 'luxon'
import { ToolExecutionRepository } from '../../../src/modules/mcp/infrastructure/repositories/tool_execution.repository.js'
import { ToolExecutionProposalDto } from '../../../src/modules/mcp/application/dtos/tool_execution_proposal.dto.js'
import type { ToolExecutionProposalDto as ToolExecutionProposal } from '../../../src/modules/mcp/application/dtos/tool_execution_proposal.dto.js'
import { ProposalFingerprintService } from '../../../src/modules/mcp/application/services/proposal_fingerprint.service.js'
import { ReceiptState } from '../../../src/modules/mcp/application/enums/receipt_state.enum.js'

const endpoint = 'https://mcp.example.test/fixture'
const endpointFingerprint = createHash('sha256').update(endpoint).digest('hex')
const toolName = 'fixture_action'
const schema = {
  type: 'object' as const,
  properties: { value: { type: 'string' as const, minLength: 1 } },
  required: ['value'],
  additionalProperties: false,
}

type JsonObject = Readonly<{ [key: string]: string }>

function isJsonObject(value: unknown): value is JsonObject {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((entry) => typeof entry === 'string')
  )
}

test('native approval and receipt guard bind exact proposals across restart, races and reconciliation', async ({
  assert,
}) => {
  const schemaName = `mastra_approval_${randomUUID().replaceAll('-', '')}`
  const projectId = randomUUID()
  const conversationId = randomUUID()
  const actorId = randomUUID()
  const accountId = randomUUID()
  const threadKey = randomUUID()
  const store = new PostgresStore({
    id: `approval-${randomUUID()}`,
    host: env.get('DB_HOST'),
    port: env.get('DB_PORT'),
    user: env.get('DB_USER'),
    password: env.get('DB_PASSWORD'),
    database: env.get('DB_DATABASE'),
    schemaName,
  })
  const memory = new Memory({
    storage: store,
    options: {
      semanticRecall: false,
      generateTitle: false,
      workingMemory: { enabled: false },
      observationalMemory: false,
    },
  })
  let activeStore = store
  let activeMemory = memory
  let effectCount = 0
  const confirmations = new Map<
    string,
    Readonly<{ proposal: ToolExecutionProposal; expectedFingerprint: string }>
  >()
  let nextResponse: 'tool' | 'text' = 'tool'
  let modelRequestCount = 0
  const originalFetch = globalThis.fetch
  globalThis.fetch = async (input, init) => {
    const request = new Request(input, init)
    assert.equal(new URL(request.url).hostname, 'generativelanguage.googleapis.com')
    assert.include(request.url, '/models/gemini-2.5-flash:')
    assert.equal(request.headers.get('x-goog-api-key'), 'synthetic-approval-key')
    assert.notInclude(await request.clone().text(), 'synthetic-approval-key')
    modelRequestCount += 1
    const payload =
      nextResponse === 'text'
        ? {
            candidates: [
              {
                content: { role: 'model', parts: [{ text: 'synthetic completion' }] },
                finishReason: 'STOP',
              },
            ],
            usageMetadata: { promptTokenCount: 1, candidatesTokenCount: 1, totalTokenCount: 2 },
          }
        : {
            candidates: [
              {
                content: {
                  role: 'model',
                  parts: [
                    {
                      functionCall: {
                        name: toolName,
                        args: { value: `exact-${modelRequestCount}` },
                      },
                    },
                  ],
                },
                finishReason: 'STOP',
              },
            ],
            usageMetadata: { promptTokenCount: 1, candidatesTokenCount: 1, totalTokenCount: 2 },
          }
    if (request.url.includes(':streamGenerateContent')) {
      return new Response(`data: ${JSON.stringify(payload)}\n\n`, {
        headers: { 'content-type': 'text/event-stream' },
      })
    }
    return Response.json(payload)
  }

  const repository = new ToolExecutionRepository()
  const fingerprints = new ProposalFingerprintService()
  const createRuntime = (runtimeStore: PostgresStore, runtimeMemory: Memory) => {
    const tool = createTool({
      id: toolName,
      description: 'Effect-counting synthetic operation. Never contacts MCP.',
      inputSchema: schema,
      requireApproval: true,
      execute: async (args, context) => {
        const runId = context.agent?.runId
        const toolCallId = context.agent?.toolCallId
        if (!runId || !toolCallId || !isJsonObject(args)) {
          throw new Error('Trusted native approval required')
        }
        const key = `${runId}:${toolCallId}`
        const confirmation = confirmations.get(key)
        if (!confirmation) throw new Error('Trusted native approval required')
        const currentProposal = await ToolExecutionProposalDto.from({
          ...confirmation.proposal,
          runId,
          toolCallId,
          arguments: args,
        })
        if (fingerprints.fingerprint(currentProposal) !== confirmation.expectedFingerprint) {
          throw new Error('Native tool call does not match trusted confirmation')
        }
        const receipt = await repository.register(currentProposal, confirmation.expectedFingerprint)
        if (!receipt) throw new Error('Receipt already claimed or proposal changed')
        confirmations.delete(key)
        effectCount += 1
        return { result: 'fixture-only' }
      },
    })
    const agent = new Agent({
      id: 'synthetic-approval-agent',
      name: 'Synthetic approval agent',
      model: { id: 'google/gemini-2.5-flash', apiKey: 'synthetic-approval-key' },
      instructions: 'Request the fixture operation when asked. Do not execute it without approval.',
      memory: runtimeMemory,
      maxRetries: 0,
    })
    new Mastra({ storage: runtimeStore, agents: { fixture: agent }, logger: false })
    return { agent, tool }
  }
  const requestContext = new RequestContext<unknown>([
    ['projectId', projectId],
    ['channelIdentityId', actorId],
    ['conversationId', conversationId],
    ['threadKey', threadKey],
  ])
  const resourceId = JSON.stringify([projectId, actorId])
  const threadId = JSON.stringify([projectId, actorId, threadKey])
  const ids = { projectId, conversationId, actorId }
  const trustedProposal = async (
    runId: string,
    toolCallId: string,
    args: JsonObject,
    expiresAt = DateTime.utc().plus({ minutes: 2 })
  ): Promise<ToolExecutionProposal> =>
    ToolExecutionProposalDto.from({
      ...ids,
      runId,
      toolCallId,
      toolName,
      arguments: args,
      schema,
      endpointFingerprint,
      expiresAt,
    })

  try {
    await db.table('projects').insert({
      id: projectId,
      name: 'Synthetic approval fixture',
      is_active: true,
      mcp_endpoint: endpoint,
    })
    await db.table('project_configs').insert({
      project_id: projectId,
      agent_name: 'Synthetic approval agent',
      system_prompt: 'Synthetic instructions',
      revision: 1,
    })
    await db.table('whatsapp_accounts').insert({
      id: accountId,
      project_id: projectId,
      instance_name: `approval-${accountId}`,
      status: 'CONNECTED',
    })
    await db.table('channel_identities').insert({
      id: actorId,
      project_id: projectId,
      account_id: accountId,
      external_sender_id: randomUUID(),
    })
    await db.table('conversations').insert({
      id: conversationId,
      project_id: projectId,
      identity_id: actorId,
      thread_key: threadKey,
    })
    await store.init()

    let { agent, tool } = createRuntime(store, memory)
    const first = await agent.generate('Run the synthetic operation.', {
      requestContext,
      memory: { resource: resourceId, thread: threadId },
      toolsets: { fixture: { [toolName]: tool } },
      requireToolApproval: true,
      maxSteps: 1,
    })
    assert.equal(first.finishReason, 'suspended')
    if (!first.runId) throw new Error('Native suspension did not return a run ID')
    const pendingRuns = await agent.listSuspendedRuns({ resourceId, threadId, page: 0, perPage: 2 })
    assert.equal(pendingRuns.total, 1)
    const nativeCall = pendingRuns.runs[0]?.toolCalls[0]
    assert.exists(nativeCall?.toolCallId)
    assert.equal(nativeCall?.toolName, toolName)
    assert.isTrue(nativeCall?.requiresApproval)
    const validated = validateToolInput(toStandardSchema(schema), nativeCall?.args, toolName)
    assert.isUndefined(validated.error)
    assert.isTrue(isJsonObject(nativeCall?.args))
    const nativeArgs = nativeCall?.args
    const nativeToolCallId = nativeCall?.toolCallId
    if (!nativeToolCallId || !isJsonObject(nativeArgs)) {
      throw new Error('Native suspension did not persist the exact tool call')
    }
    const proposal = await trustedProposal(first.runId, nativeToolCallId, nativeArgs)
    const expectedFingerprint = fingerprints.fingerprint(proposal)
    assert.isNotNull(expectedFingerprint)
    if (!expectedFingerprint) throw new Error('Could not fingerprint native proposal')
    assert.equal(effectCount, 0)

    const toolExecute = tool.execute
    if (!toolExecute) throw new Error('Synthetic tool executor was not installed')
    const directContext = {
      requestContext,
      agent: {
        agentId: 'synthetic-approval-agent',
        toolCallId: nativeToolCallId,
        runId: proposal.runId,
        messages: [],
        suspend: async () => undefined,
      },
    }
    await assert.rejects(
      () => toolExecute({ value: nativeArgs.value }, directContext),
      /Trusted native approval required/u
    )
    assert.equal(effectCount, 0)

    const changed: ToolExecutionProposal[] = await Promise.all([
      ToolExecutionProposalDto.from({ ...proposal, actorId: randomUUID() }),
      ToolExecutionProposalDto.from({ ...proposal, arguments: { value: 'other' } }),
      ToolExecutionProposalDto.from({ ...proposal, schema: { type: 'object', properties: {} } }),
      ToolExecutionProposalDto.from({
        ...proposal,
        endpointFingerprint: createHash('sha256').update('https://other.test').digest('hex'),
      }),
      ToolExecutionProposalDto.from({
        ...proposal,
        expiresAt: DateTime.utc().minus({ seconds: 1 }),
      }),
    ])
    for (const changedProposal of changed) {
      assert.notEqual(fingerprints.fingerprint(changedProposal), expectedFingerprint)
    }
    assert.isNull(
      await repository.find(projectId, conversationId, proposal.runId, proposal.toolCallId)
    )
    assert.equal(effectCount, 0)

    await memory.settled()
    await store.close()
    const restartedStore = new PostgresStore({
      id: `approval-restart-${randomUUID()}`,
      host: env.get('DB_HOST'),
      port: env.get('DB_PORT'),
      user: env.get('DB_USER'),
      password: env.get('DB_PASSWORD'),
      database: env.get('DB_DATABASE'),
      schemaName,
    })
    const restartedMemory = new Memory({
      storage: restartedStore,
      options: {
        semanticRecall: false,
        generateTitle: false,
        workingMemory: { enabled: false },
        observationalMemory: false,
      },
    })
    activeStore = restartedStore
    activeMemory = restartedMemory
    await restartedStore.init()
    const restartedRuntime = createRuntime(restartedStore, restartedMemory)
    agent = restartedRuntime.agent
    tool = restartedRuntime.tool
    const restored = await agent.listSuspendedRuns({ resourceId, threadId, page: 0, perPage: 2 })
    assert.equal(restored.total, 1)
    assert.deepEqual(restored.runs[0]?.toolCalls[0]?.args, proposal.arguments)
    assert.equal(effectCount, 0)

    const authorizeExactConfirmation = async (
      currentProposal: ToolExecutionProposal
    ): Promise<boolean> => {
      const currentFingerprint = fingerprints.fingerprint(currentProposal)
      if (currentFingerprint !== expectedFingerprint) return false
      const currentRun = restored.runs.find(({ runId }) => runId === currentProposal.runId)
      const currentCall = currentRun?.toolCalls.find(
        ({ toolCallId }) => toolCallId === currentProposal.toolCallId
      )
      if (
        !currentCall?.requiresApproval ||
        !isJsonObject(currentCall.args) ||
        fingerprints.fingerprint(
          await ToolExecutionProposalDto.from({
            ...currentProposal,
            arguments: currentCall.args,
          })
        ) !== expectedFingerprint
      ) {
        return false
      }
      confirmations.set(`${currentProposal.runId}:${currentProposal.toolCallId}`, {
        proposal: currentProposal,
        expectedFingerprint,
      })
      return true
    }
    for (const changedProposal of changed) {
      assert.isFalse(await authorizeExactConfirmation(changedProposal))
    }
    assert.equal(confirmations.size, 0)
    assert.isTrue(await authorizeExactConfirmation(proposal))
    assert.isTrue(await authorizeExactConfirmation(proposal))
    assert.equal(effectCount, 0)
    nextResponse = 'text'
    const concurrentApprovals = await Promise.allSettled([
      agent.approveToolCall({
        runId: proposal.runId,
        toolCallId: proposal.toolCallId,
        requestContext,
        memory: { resource: resourceId, thread: threadId },
        toolsets: { fixture: { [toolName]: tool } },
      }),
      agent.approveToolCall({
        runId: proposal.runId,
        toolCallId: proposal.toolCallId,
        requestContext,
        memory: { resource: resourceId, thread: threadId },
        toolsets: { fixture: { [toolName]: tool } },
      }),
    ])
    for (const result of concurrentApprovals) {
      if (result.status === 'fulfilled') await result.value.text
    }
    assert.equal(effectCount, 1)

    const receipt = await repository.find(
      projectId,
      conversationId,
      proposal.runId,
      proposal.toolCallId
    )
    assert.exists(receipt)
    assert.equal(receipt?.state, 'UNCERTAIN')
    if (!receipt) throw new Error('Expected one atomic receipt reservation')
    await assert.rejects(
      () => toolExecute({ value: nativeArgs.value }, directContext),
      /Trusted native approval required/u
    )
    assert.equal(effectCount, 1)
    const reconciled = await repository.reconcile(projectId, conversationId, receipt.id, {
      outcome: ReceiptState.SUCCEEDED,
      receipt: 'fixture:known-result',
    })
    assert.equal(reconciled?.state, 'SUCCEEDED')
    assert.equal(effectCount, 1)
    assert.isNull(await repository.register(proposal, expectedFingerprint))
    assert.isNull(
      await repository.reconcile(projectId, conversationId, receipt.id, {
        outcome: ReceiptState.SUCCEEDED,
        receipt: 'fixture:repeat',
      })
    )
    assert.equal(effectCount, 1)

    nextResponse = 'tool'
    const second = await agent.generate('Run an independent synthetic operation.', {
      requestContext,
      memory: { resource: resourceId, thread: threadId },
      toolsets: { fixture: { [toolName]: tool } },
      requireToolApproval: true,
      maxSteps: 1,
    })
    assert.equal(second.finishReason, 'suspended')
    if (!second.runId) throw new Error('Second native suspension did not return a run ID')
    const secondRuns = await agent.listSuspendedRuns({ resourceId, threadId, page: 0, perPage: 2 })
    const secondRun = secondRuns.runs.find(({ runId }) => runId === second.runId)
    const secondCall = secondRun?.toolCalls[0]
    assert.exists(secondCall?.toolCallId)
    assert.isTrue(secondCall?.requiresApproval)
    const secondArgs = secondCall?.args
    const secondToolCallId = secondCall?.toolCallId
    if (!secondToolCallId || !isJsonObject(secondArgs)) {
      throw new Error('Second proposal was not independently suspended')
    }
    const secondProposal = await trustedProposal(second.runId, secondToolCallId, secondArgs)
    const secondFingerprint = fingerprints.fingerprint(secondProposal)
    assert.isNotNull(secondFingerprint)
    if (!secondFingerprint) throw new Error('Could not fingerprint second native proposal')
    const nativeSecondCall = secondRun?.toolCalls.find(
      ({ toolCallId }) => toolCallId === secondProposal.toolCallId
    )
    const authorizeSecond =
      fingerprints.fingerprint(secondProposal) === secondFingerprint &&
      nativeSecondCall?.requiresApproval === true &&
      isJsonObject(nativeSecondCall.args) &&
      fingerprints.fingerprint(
        await ToolExecutionProposalDto.from({
          ...secondProposal,
          arguments: nativeSecondCall.args,
        })
      ) === secondFingerprint
    assert.isTrue(authorizeSecond)
    confirmations.set(`${secondProposal.runId}:${secondProposal.toolCallId}`, {
      proposal: secondProposal,
      expectedFingerprint: secondFingerprint,
    })
    const secondApproval = await agent.approveToolCall({
      runId: second.runId,
      toolCallId: secondToolCallId,
      requestContext,
      memory: { resource: resourceId, thread: threadId },
      toolsets: { fixture: { [toolName]: tool } },
    })
    await secondApproval.text
    assert.equal(effectCount, 2)
  } finally {
    globalThis.fetch = originalFetch
    await activeMemory.settled()
    await activeStore.close()
    await db.from('tool_executions').where('project_id', projectId).delete()
    await db.from('conversations').where('id', conversationId).delete()
    await db.from('channel_identities').where('id', actorId).delete()
    await db.from('whatsapp_accounts').where('id', accountId).delete()
    await db.from('project_configs').where('project_id', projectId).delete()
    await db.from('projects').where('id', projectId).delete()
    await db.rawQuery('DROP SCHEMA IF EXISTS ?? CASCADE', [schemaName])
  }
})
