import { test } from '@japa/runner'
import { DateTime } from 'luxon'
import { AgentProposalContract, ApproveAgentProposalContract } from '../../../src/modules/ai/api.js'
import { AgentReplyStatus } from '../../../src/modules/ai/application/enums/agent_reply_status.enum.js'
import type {
  AgentApprovalTurn,
  AgentConversationScopeDto,
  AgentReplyDto,
  NativePendingToolCall,
} from '../../../src/modules/ai/api.js'
import {
  DiscoverProjectMcpToolsAction,
  GetProjectAction,
} from '../../../src/modules/projects/api.js'
import type { DiscoveredMcpToolDto } from '../../../src/modules/projects/api.js'
import type { ProjectDto } from '../../../src/modules/projects/application/dtos/project.dto.js'
import { McpDiscoveryContract } from '../../../src/modules/projects/application/contracts/mcp_discovery.contract.js'
import { ProjectRepository } from '../../../src/modules/projects/infrastructure/repositories/project.repository.js'
import { ConfirmToolExecutionAction } from '../../../src/modules/mcp/application/actions/confirm_tool_execution.action.js'
import { ConfirmToolExecutionDto } from '../../../src/modules/mcp/application/dtos/confirm_tool_execution.dto.js'
import { ToolExecutionProposalDto } from '../../../src/modules/mcp/application/dtos/tool_execution_proposal.dto.js'
import type { ToolExecutionReceiptDto } from '../../../src/modules/mcp/application/dtos/tool_execution_receipt.dto.js'
import { McpToolTransportStatus } from '../../../src/modules/mcp/application/enums/mcp_tool_transport_status.enum.js'
import { ReceiptState } from '../../../src/modules/mcp/application/enums/receipt_state.enum.js'
import { ToolExecutionRepository } from '../../../src/modules/mcp/infrastructure/repositories/tool_execution.repository.js'
import { McpToolTransportContract } from '../../../src/modules/mcp/application/contracts/mcp_tool_transport.contract.js'
import { ProposalFingerprintService } from '../../../src/modules/mcp/application/services/proposal_fingerprint.service.js'

const projectId = '11111111-1111-4111-8111-111111111111'
const actorId = '22222222-2222-4222-8222-222222222222'
const conversationId = '33333333-3333-4333-8333-333333333333'
const threadKey = 'opaque:thread/ keep whitespace'
const endpoint = 'https://fixture.invalid/mcp'
const schema = {
  type: 'object',
  properties: { query: { type: 'string' } },
  required: ['query'],
  additionalProperties: false,
}

class FakeProjectRepository extends ProjectRepository {
  constructor(private readonly project: ProjectDto | null) {
    super()
  }

  override async get(_id: string): Promise<ProjectDto | null> {
    return this.project
  }
}

class FakeMcpDiscovery extends McpDiscoveryContract {
  constructor(public tools: readonly DiscoveredMcpToolDto[]) {
    super()
  }

  async discover() {
    return { status: 'ok' as const, tools: this.tools }
  }
}

class FakeAgentProposal extends AgentProposalContract {
  pendingCall: NativePendingToolCall | null = null
  pendingScopes: AgentConversationScopeDto[] = []

  async pending(scope: AgentConversationScopeDto): Promise<NativePendingToolCall | null> {
    this.pendingScopes.push(scope)
    return this.pendingCall
  }

  async decline(): Promise<boolean> {
    return false
  }
}

class FakeApproval extends ApproveAgentProposalContract {
  turns: AgentApprovalTurn[] = []

  async approve(turn: AgentApprovalTurn): Promise<AgentReplyDto> {
    this.turns.push(turn)
    return { status: AgentReplyStatus.TEXT, text: 'synthetic continuation' }
  }
}

class FakeReceipts extends ToolExecutionRepository {
  receipt: ToolExecutionReceiptDto | null = null
  lookups: string[][] = []

  override async find(
    currentProjectId: string,
    currentConversationId: string,
    runId: string,
    toolCallId: string
  ): Promise<ToolExecutionReceiptDto | null> {
    this.lookups.push([currentProjectId, currentConversationId, runId, toolCallId])
    return this.receipt
  }
}

class FakeTransport extends McpToolTransportContract {
  validationCalls: Readonly<{ tool: DiscoveredMcpToolDto; args: NativePendingToolCall['args'] }>[] =
    []
  valid = true
  dispatchCalls = 0

  validArguments(tool: DiscoveredMcpToolDto, args: NativePendingToolCall['args']): boolean {
    this.validationCalls.push({ tool, args })
    return this.valid
  }

  async dispatch() {
    this.dispatchCalls++
    return { status: McpToolTransportStatus.FAILED } as const
  }
}

async function setup(
  options: {
    expiresAt?: DateTime
    project?: ProjectDto | null
    currentTool?: DiscoveredMcpToolDto
    pending?: NativePendingToolCall | null
    receipt?: ToolExecutionReceiptDto | null
  } = {}
) {
  const fingerprints = new ProposalFingerprintService()
  const project: ProjectDto | null =
    options.project === undefined
      ? {
          id: projectId,
          name: 'Synthetic project',
          isActive: true,
          mcpEndpoint: endpoint,
          config: { agentName: 'Synthetic agent', systemPrompt: 'Synthetic prompt', revision: 7 },
        }
      : options.project
  const currentTool = options.currentTool ?? {
    name: 'fixture_tool',
    inputSchema: schema,
    annotations: { readOnlyHint: false },
  }
  const nativeCall: NativePendingToolCall = {
    runId: 'native-run',
    toolCallId: 'native-call',
    toolName: 'fixture_tool',
    args: { query: 'synthetic input' },
  }
  const proposal = await ToolExecutionProposalDto.from({
    projectId,
    conversationId,
    actorId,
    runId: nativeCall.runId,
    toolCallId: nativeCall.toolCallId,
    toolName: nativeCall.toolName,
    arguments: nativeCall.args,
    schema,
    endpointFingerprint: fingerprints.endpointFingerprint(endpoint),
    expiresAt: options.expiresAt ?? DateTime.utc().plus({ minutes: 8 }),
  })
  const projectRepository = new FakeProjectRepository(project)
  const nativeDiscovery = new FakeMcpDiscovery([currentTool])
  const agent = new FakeAgentProposal()
  agent.pendingCall = options.pending === undefined ? nativeCall : options.pending
  const approval = new FakeApproval()
  const receipts = new FakeReceipts()
  receipts.receipt = options.receipt ?? null
  const transport = new FakeTransport()
  const action = new ConfirmToolExecutionAction(
    new GetProjectAction(projectRepository),
    new DiscoverProjectMcpToolsAction(projectRepository, nativeDiscovery),
    agent,
    approval,
    receipts,
    transport,
    fingerprints
  )
  return {
    action,
    agent,
    approval,
    receipts,
    transport,
    proposal,
    fingerprints,
  }
}

test('confirms the exact current scoped proposal and maps its native approval turn', async ({
  assert,
}) => {
  const fixture = await setup()
  const expectedFingerprint = fixture.fingerprints.fingerprint(fixture.proposal)
  assert.isNotNull(expectedFingerprint)
  const input = await ConfirmToolExecutionDto.from({ threadKey, expectedFingerprint })

  const result = await fixture.action.execute(input, fixture.proposal)

  assert.deepEqual(result, { status: AgentReplyStatus.TEXT, text: 'synthetic continuation' })
  assert.deepEqual(fixture.agent.pendingScopes, [
    { projectId, channelIdentityId: actorId, conversationId, threadKey },
  ])
  assert.equal(fixture.approval.turns.length, 1)
  assert.deepEqual(fixture.approval.turns[0], {
    scope: { projectId, channelIdentityId: actorId, conversationId, threadKey },
    tool: {
      name: 'fixture_tool',
      inputSchema: schema,
      annotations: { readOnlyHint: false },
    },
    endpointFingerprint: fixture.fingerprints.endpointFingerprint(endpoint),
    config: {
      agentName: 'Synthetic agent',
      systemPrompt: 'Synthetic prompt',
      revision: 7,
    },
    catalog: {
      tools: [
        {
          name: 'fixture_tool',
          inputSchema: schema,
          annotations: { readOnlyHint: false },
        },
      ],
      endpointFingerprint: fixture.fingerprints.endpointFingerprint(endpoint),
    },
    runId: 'native-run',
    toolCallId: 'native-call',
    arguments: { query: 'synthetic input' },
    approvalGrant: {
      runId: 'native-run',
      toolCallId: 'native-call',
      expectedFingerprint,
      expiresAt: fixture.proposal.expiresAt,
    },
  })
  assert.equal(fixture.transport.validationCalls.length, 1)
  assert.equal(fixture.transport.dispatchCalls, 0)
  assert.deepEqual(fixture.receipts.lookups, [
    [projectId, conversationId, 'native-run', 'native-call'],
  ])
})

test('rejects mismatched, stale, expired, changed-policy, or already-dispatched proposals', async ({
  assert,
}) => {
  const mismatched = await setup()
  const validFingerprint = mismatched.fingerprints.fingerprint(mismatched.proposal)
  assert.isNotNull(validFingerprint)
  const wrongInput = await ConfirmToolExecutionDto.from({
    threadKey,
    expectedFingerprint: '0'.repeat(64),
  })
  assert.isNull(await mismatched.action.execute(wrongInput, mismatched.proposal))
  assert.isEmpty(mismatched.approval.turns)

  const stale = await setup({
    pending: {
      runId: 'replacement-run',
      toolCallId: 'native-call',
      toolName: 'fixture_tool',
      args: { query: 'synthetic input' },
    },
  })
  const staleFingerprint = stale.fingerprints.fingerprint(stale.proposal)
  assert.isNotNull(staleFingerprint)
  assert.isNull(
    await stale.action.execute(
      await ConfirmToolExecutionDto.from({ threadKey, expectedFingerprint: staleFingerprint }),
      stale.proposal
    )
  )
  assert.isEmpty(stale.receipts.lookups)

  const expired = await setup({ expiresAt: DateTime.utc().minus({ seconds: 1 }) })
  const expiredFingerprint = expired.fingerprints.fingerprint(expired.proposal)
  assert.isNotNull(expiredFingerprint)
  assert.isNull(
    await expired.action.execute(
      await ConfirmToolExecutionDto.from({ threadKey, expectedFingerprint: expiredFingerprint }),
      expired.proposal
    )
  )

  const changedPolicy = await setup({
    currentTool: {
      name: 'fixture_tool',
      inputSchema: schema,
      annotations: { readOnlyHint: true },
    },
  })
  const policyFingerprint = changedPolicy.fingerprints.fingerprint(changedPolicy.proposal)
  assert.isNotNull(policyFingerprint)
  assert.isNull(
    await changedPolicy.action.execute(
      await ConfirmToolExecutionDto.from({ threadKey, expectedFingerprint: policyFingerprint }),
      changedPolicy.proposal
    )
  )

  const changedSchema = await setup({
    currentTool: {
      name: 'fixture_tool',
      inputSchema: {
        type: 'object',
        properties: { query: { type: 'string' }, mode: { type: 'string' } },
        required: ['query'],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: false },
    },
  })
  const changedSchemaFingerprint = changedSchema.fingerprints.fingerprint(changedSchema.proposal)
  assert.isNotNull(changedSchemaFingerprint)
  assert.isNull(
    await changedSchema.action.execute(
      await ConfirmToolExecutionDto.from({
        threadKey,
        expectedFingerprint: changedSchemaFingerprint,
      }),
      changedSchema.proposal
    )
  )

  const inactive = await setup({
    project: {
      id: projectId,
      name: 'Inactive synthetic project',
      isActive: false,
      mcpEndpoint: endpoint,
      config: { agentName: 'Synthetic agent', systemPrompt: 'Synthetic prompt', revision: 7 },
    },
  })
  const inactiveFingerprint = inactive.fingerprints.fingerprint(inactive.proposal)
  assert.isNotNull(inactiveFingerprint)
  assert.isNull(
    await inactive.action.execute(
      await ConfirmToolExecutionDto.from({ threadKey, expectedFingerprint: inactiveFingerprint }),
      inactive.proposal
    )
  )

  const receiptFixture = await setup()
  const receiptFingerprint = receiptFixture.fingerprints.fingerprint(receiptFixture.proposal)
  if (!receiptFingerprint) throw new Error('Expected a valid fixture fingerprint')
  receiptFixture.receipts.receipt = {
    id: 'synthetic-receipt',
    projectId,
    conversationId,
    runId: 'native-run',
    toolCallId: 'native-call',
    proposalFingerprint: receiptFingerprint,
    expiresAt: receiptFixture.proposal.expiresAt!,
    state: ReceiptState.UNCERTAIN,
    result: null,
  }
  assert.isNull(
    await receiptFixture.action.execute(
      await ConfirmToolExecutionDto.from({ threadKey, expectedFingerprint: receiptFingerprint }),
      receiptFixture.proposal
    )
  )
  assert.isEmpty(receiptFixture.approval.turns)
})

test('validates opaque thread key and server-owned fingerprint at DTO ingress', async ({
  assert,
}) => {
  const dto = await ConfirmToolExecutionDto.from({
    threadKey,
    expectedFingerprint: 'a'.repeat(64),
  })
  assert.equal(dto.threadKey, threadKey)
  await assert.rejects(() =>
    ConfirmToolExecutionDto.from({ threadKey: '  ', expectedFingerprint: 'a'.repeat(64) })
  )
  await assert.rejects(() =>
    ConfirmToolExecutionDto.from({
      threadKey: 'x'.repeat(256),
      expectedFingerprint: 'a'.repeat(64),
    })
  )
  await assert.rejects(() =>
    ConfirmToolExecutionDto.from({ threadKey, expectedFingerprint: 'A'.repeat(64) })
  )
})
