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
const readToolName = 'fixture_read'
const falseHintToolName = 'fixture_false_hint'
const absentHintToolName = 'fixture_absent_hint'
const unpublishedToolName = 'unpublished_fixture'
const schema = {
  type: 'object' as const,
  properties: { value: { type: 'string' as const, minLength: 1 } },
  required: ['value'],
  additionalProperties: false,
}

type JsonObject = Readonly<{ [key: string]: string }>
type SyntheticModelResponse =
  Readonly<{ toolName: string; args: Record<string, string> }> | Readonly<{ text: string }>

function geminiFunctionDeclarationNames(payload: unknown): string[] {
  if (
    typeof payload !== 'object' ||
    payload === null ||
    !('tools' in payload) ||
    !Array.isArray(payload.tools)
  ) {
    return []
  }
  const names: string[] = []
  for (const tool of payload.tools) {
    if (
      typeof tool !== 'object' ||
      tool === null ||
      !('functionDeclarations' in tool) ||
      !Array.isArray(tool.functionDeclarations)
    ) {
      continue
    }
    for (const declaration of tool.functionDeclarations) {
      if (
        typeof declaration === 'object' &&
        declaration !== null &&
        'name' in declaration &&
        typeof declaration.name === 'string'
      ) {
        names.push(declaration.name)
      }
    }
  }
  return names.sort()
}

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
  let lastExecutionContext:
    Readonly<{ runId: string; toolCallId: string; projectId: unknown }> | undefined
  const confirmations = new Map<
    string,
    Readonly<{ proposal: ToolExecutionProposal; expectedFingerprint: string }>
  >()
  let nextResponse: 'tool' | 'text' = 'tool'
  let responseSequence: SyntheticModelResponse[] | null = null
  let captureSelectiveDeclarations = false
  const selectiveDeclarationNames: string[][] = []
  let modelRequestCount = 0
  const originalFetch = globalThis.fetch
  globalThis.fetch = async (input, init) => {
    const request = new Request(input, init)
    assert.equal(new URL(request.url).hostname, 'generativelanguage.googleapis.com')
    assert.include(request.url, '/models/gemini-2.5-flash:')
    assert.equal(request.headers.get('x-goog-api-key'), 'synthetic-approval-key')
    const requestBody = await request.clone().text()
    assert.notInclude(requestBody, 'synthetic-approval-key')
    if (captureSelectiveDeclarations) {
      const requestPayload: unknown = JSON.parse(requestBody)
      selectiveDeclarationNames.push(geminiFunctionDeclarationNames(requestPayload))
    }
    modelRequestCount += 1
    const sequencedResponse = responseSequence?.shift()
    const response: SyntheticModelResponse =
      sequencedResponse ??
      (nextResponse === 'text'
        ? { text: 'synthetic completion' }
        : { toolName, args: { value: `exact-${modelRequestCount}` } })
    const responseParts =
      'text' in response
        ? [{ text: response.text }]
        : [{ functionCall: { name: response.toolName, args: response.args } }]
    const payload = {
      candidates: [
        {
          content: { role: 'model', parts: responseParts },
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
        lastExecutionContext = {
          runId,
          toolCallId,
          projectId: context.requestContext?.get('projectId'),
        }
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

    const readSchema = {
      type: 'object' as const,
      properties: { key: { type: 'string' as const } },
      required: ['key'],
      additionalProperties: false,
    }
    let readEffectCount = 0
    let directProposal: ToolExecutionProposal | undefined
    const readTool = createTool({
      id: readToolName,
      description: 'Synthetic read-only fixture operation.',
      inputSchema: readSchema,
      requireApproval: false,
      execute: async (args, context) => {
        const runId = context.agent?.runId
        const toolCallId = context.agent?.toolCallId
        if (!runId || !toolCallId || !isJsonObject(args)) {
          throw new Error('Trusted direct dispatch required')
        }
        const directReadProposal = await ToolExecutionProposalDto.from({
          ...ids,
          runId,
          toolCallId,
          toolName: readToolName,
          arguments: args,
          schema: readSchema,
          endpointFingerprint,
          expiresAt: DateTime.utc().plus({ minutes: 2 }),
        })
        const fingerprint = fingerprints.fingerprint(directReadProposal)
        const directReadReceipt = fingerprint
          ? await repository.register(directReadProposal, fingerprint)
          : null
        if (!directReadReceipt) {
          throw new Error('Direct dispatch receipt already claimed or proposal changed')
        }
        directProposal = directReadProposal
        readEffectCount += 1
        const directReadReconciled = await repository.reconcile(
          projectId,
          conversationId,
          directReadReceipt.id,
          {
            outcome: ReceiptState.SUCCEEDED,
            receipt: directReadReceipt.id,
          }
        )
        if (directReadReconciled?.state !== ReceiptState.SUCCEEDED) {
          throw new Error('Direct dispatch outcome could not be recorded')
        }
        return { result: 'fixture-read-result' }
      },
    })
    const publishedTools = { [readToolName]: readTool, [toolName]: tool }
    responseSequence = [
      { toolName: readToolName, args: { key: 'synthetic-key' } },
      { toolName, args: { value: 'selective-mutation' } },
      { text: 'selective sequence complete' },
    ]
    captureSelectiveDeclarations = true
    const selective = await agent.generate('Read, then request the synthetic mutation.', {
      requestContext,
      memory: { resource: resourceId, thread: threadId },
      toolsets: { fixture: publishedTools },
      maxSteps: 3,
    })
    captureSelectiveDeclarations = false
    assert.notEqual(selectiveDeclarationNames.length, 0)
    for (const names of selectiveDeclarationNames) {
      assert.deepEqual(names, [readToolName, toolName].sort())
      assert.notInclude(names, unpublishedToolName)
    }
    assert.equal(selective.finishReason, 'suspended')
    if (!selective.runId) throw new Error('Selective sequence did not return a run ID')
    const selectiveRuns = await agent.listSuspendedRuns({
      resourceId,
      threadId,
      page: 0,
      perPage: 3,
    })
    const selectiveRun = selectiveRuns.runs.find(({ runId }) => runId === selective.runId)
    const selectiveCall = selectiveRun?.toolCalls[0]
    assert.equal(selectiveRun?.toolCalls.length, 1)
    assert.equal(selectiveCall?.toolName, toolName)
    assert.isTrue(selectiveCall?.requiresApproval)
    assert.deepEqual(selectiveCall?.args, { value: 'selective-mutation' })
    assert.exists(selectiveCall?.toolCallId)
    assert.equal(readEffectCount, 1)
    assert.equal(effectCount, 2)
    if (!selectiveCall?.toolCallId || !isJsonObject(selectiveCall.args)) {
      throw new Error('Selective mutation did not preserve its exact pending call')
    }
    assert.exists(directProposal)
    if (!directProposal) throw new Error('Eligible read did not reserve its dispatch receipt')
    const directFingerprint = fingerprints.fingerprint(directProposal)
    assert.isNotNull(directFingerprint)
    if (!directFingerprint) throw new Error('Eligible read proposal could not be fingerprinted')
    assert.isNull(await repository.register(directProposal, directFingerprint))
    assert.equal(readEffectCount, 1)

    await activeMemory.settled()
    await activeStore.close()
    const selectiveRestartStore = new PostgresStore({
      id: `approval-selective-restart-${randomUUID()}`,
      host: env.get('DB_HOST'),
      port: env.get('DB_PORT'),
      user: env.get('DB_USER'),
      password: env.get('DB_PASSWORD'),
      database: env.get('DB_DATABASE'),
      schemaName,
    })
    const selectiveRestartMemory = new Memory({
      storage: selectiveRestartStore,
      options: {
        semanticRecall: false,
        generateTitle: false,
        workingMemory: { enabled: false },
        observationalMemory: false,
      },
    })
    activeStore = selectiveRestartStore
    activeMemory = selectiveRestartMemory
    await selectiveRestartStore.init()
    const selectiveRestartRuntime = createRuntime(selectiveRestartStore, selectiveRestartMemory)
    agent = selectiveRestartRuntime.agent
    tool = selectiveRestartRuntime.tool
    const restoredSelectiveRuns = await agent.listSuspendedRuns({
      resourceId,
      threadId,
      page: 0,
      perPage: 3,
    })
    const restoredSelectiveRun = restoredSelectiveRuns.runs.find(
      ({ runId }) => runId === selective.runId
    )
    const restoredSelectiveCall = restoredSelectiveRun?.toolCalls.find(
      ({ toolCallId }) => toolCallId === selectiveCall.toolCallId
    )
    assert.equal(restoredSelectiveCall?.toolName, toolName)
    assert.deepEqual(restoredSelectiveCall?.args, selectiveCall.args)
    assert.isTrue(restoredSelectiveCall?.requiresApproval)
    const selectiveProposal = await trustedProposal(
      selective.runId,
      selectiveCall.toolCallId,
      selectiveCall.args
    )
    const selectiveFingerprint = fingerprints.fingerprint(selectiveProposal)
    assert.isNotNull(selectiveFingerprint)
    if (!selectiveFingerprint) throw new Error('Selective mutation could not be fingerprinted')
    confirmations.set(`${selective.runId}:${selectiveCall.toolCallId}`, {
      proposal: selectiveProposal,
      expectedFingerprint: selectiveFingerprint,
    })
    const selectiveApproval = await agent.approveToolCall({
      runId: selective.runId,
      toolCallId: selectiveCall.toolCallId,
      requestContext: new RequestContext<unknown>([
        ['projectId', projectId],
        ['channelIdentityId', actorId],
        ['conversationId', conversationId],
        ['threadKey', threadKey],
      ]),
      memory: { resource: resourceId, thread: threadId },
      toolsets: { fixture: { [readToolName]: readTool, [toolName]: tool } },
      maxSteps: 3,
    })
    assert.equal(await selectiveApproval.text, 'selective sequence complete')
    assert.equal(readEffectCount, 1)
    assert.equal(effectCount, 3)
    assert.deepEqual(lastExecutionContext, {
      runId: selective.runId,
      toolCallId: selectiveCall.toolCallId,
      projectId,
    })
    assert.isNull(await repository.register(selectiveProposal, selectiveFingerprint))
    assert.equal(effectCount, 3)
    assert.exists(
      await repository.find(
        projectId,
        conversationId,
        directProposal.runId,
        directProposal.toolCallId
      )
    )
    assert.exists(
      await repository.find(projectId, conversationId, selective.runId, selectiveCall.toolCallId)
    )
    const falseHintAnnotations: Readonly<{ readOnlyHint?: boolean }> = { readOnlyHint: false }
    const absentHintAnnotations: Readonly<{ readOnlyHint?: boolean }> = {}
    let rejectedHintEffectCount = 0
    const falseHintTool = createTool({
      id: falseHintToolName,
      description: 'Synthetic tool with an explicit false read-only hint.',
      inputSchema: schema,
      requireApproval: falseHintAnnotations.readOnlyHint !== true,
      execute: async () => {
        rejectedHintEffectCount += 1
        throw new Error('Approval-required fixture tool executed')
      },
    })
    const absentHintTool = createTool({
      id: absentHintToolName,
      description: 'Synthetic tool with no read-only hint.',
      inputSchema: schema,
      requireApproval: absentHintAnnotations.readOnlyHint !== true,
      execute: async () => {
        rejectedHintEffectCount += 1
        throw new Error('Approval-required fixture tool executed')
      },
    })
    responseSequence = [
      { toolName: falseHintToolName, args: { value: 'false-hint' } },
      { toolName: absentHintToolName, args: { value: 'absent-hint' } },
    ]
    for (const [name, pendingTool] of [
      [falseHintToolName, falseHintTool],
      [absentHintToolName, absentHintTool],
    ] as const) {
      const hintResourceId = `${resourceId}:${name}`
      const hintThreadId = `${threadId}:${name}`
      const pending = await agent.generate(`Request ${name}.`, {
        requestContext,
        memory: { resource: hintResourceId, thread: hintThreadId },
        toolsets: { fixture: { [name]: pendingTool } },
        maxSteps: 1,
      })
      assert.equal(pending.finishReason, 'suspended')
      if (!pending.runId) throw new Error(`${name} did not suspend`)
      const hintPendingRuns = await agent.listSuspendedRuns({
        resourceId: hintResourceId,
        threadId: hintThreadId,
        page: 0,
        perPage: 1,
      })
      const pendingCall = hintPendingRuns.runs[0]?.toolCalls[0]
      assert.equal(pendingCall?.toolName, name)
      assert.isTrue(pendingCall?.requiresApproval)
    }
    assert.equal(rejectedHintEffectCount, 0)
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
