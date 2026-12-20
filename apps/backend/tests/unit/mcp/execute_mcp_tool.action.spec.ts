import { test } from '@japa/runner'
import { DateTime } from 'luxon'
import type { AgentToolDispatchInput } from '../../../src/modules/ai/application/types/agent_tool_dispatch_input.type.js'
import { GetProjectAction } from '../../../src/modules/projects/application/actions/get_project.action.js'
import { DiscoverProjectMcpToolsAction } from '../../../src/modules/projects/application/actions/discover_project_mcp_tools.action.js'
import { McpDiscoveryContract } from '../../../src/modules/projects/application/contracts/mcp_discovery.contract.js'
import type { ProjectDto } from '../../../src/modules/projects/application/dtos/project.dto.js'
import { ProjectRepository } from '../../../src/modules/projects/infrastructure/repositories/project.repository.js'
import { McpToolTransportContract } from '../../../src/modules/mcp/application/contracts/mcp_tool_transport.contract.js'
import type { McpToolTransportInput } from '../../../src/modules/mcp/application/types/mcp_tool_transport_input.type.js'
import type { McpToolTransportOutcome } from '../../../src/modules/mcp/application/types/mcp_tool_transport_outcome.type.js'
import { ToolExecutionProposalDto } from '../../../src/modules/mcp/application/dtos/tool_execution_proposal.dto.js'
import type { ToolExecutionReceiptDto } from '../../../src/modules/mcp/application/dtos/tool_execution_receipt.dto.js'
import type { ToolExecutionOutcomeDto } from '../../../src/modules/mcp/application/dtos/tool_execution_outcome.dto.js'
import { ReceiptState } from '../../../src/modules/mcp/application/enums/receipt_state.enum.js'
import { McpToolTransportStatus } from '../../../src/modules/mcp/application/enums/mcp_tool_transport_status.enum.js'
import { ExecuteMcpToolAction } from '../../../src/modules/mcp/application/actions/execute_mcp_tool.action.js'
import { ProposalFingerprintService } from '../../../src/modules/mcp/application/services/proposal_fingerprint.service.js'
import type { ToolDispatchAuthorization } from '../../../src/modules/mcp/application/types/tool_dispatch_authorization.type.js'
import { ToolExecutionRepository } from '../../../src/modules/mcp/infrastructure/repositories/tool_execution.repository.js'

const endpoint = 'https://mcp.example.test/fixture'
const ids = {
  projectId: '11111111-1111-4111-8111-111111111111',
  channelIdentityId: '22222222-2222-4222-8222-222222222222',
  conversationId: '33333333-3333-4333-8333-333333333333',
  threadKey: 'fixture-thread',
}
const schema = {
  type: 'object' as const,
  properties: { value: { type: 'string' as const, minLength: 1 } },
  required: ['value'],
  additionalProperties: false,
}

class FixtureProjectRepository extends ProjectRepository {
  constructor(private readonly project: ProjectDto) {
    super()
  }

  override async get(id: string): Promise<ProjectDto | null> {
    return id === this.project.id ? this.project : null
  }
}

class FixtureDiscovery extends McpDiscoveryContract {
  constructor(private readonly tools: readonly AgentToolDispatchInput['tool'][]) {
    super()
  }

  async discover() {
    return { status: 'ok' as const, tools: this.tools }
  }
}

class FixtureTransport extends McpToolTransportContract {
  calls: McpToolTransportInput[] = []
  valid = true
  outcome: McpToolTransportOutcome = {
    status: McpToolTransportStatus.SUCCEEDED,
    result: { value: 'sanitized-result' },
  }

  validArguments(): boolean {
    return this.valid
  }

  async dispatch(input: McpToolTransportInput): Promise<McpToolTransportOutcome> {
    this.calls.push(input)
    return this.outcome
  }
}

class FixtureReceipts extends ToolExecutionRepository {
  proposals: ToolExecutionProposalDto[] = []
  registered: ToolExecutionReceiptDto | null = null
  reconciled: ToolExecutionReceiptDto | null = null
  outcomes: ToolExecutionOutcomeDto[] = []

  override async register(
    proposal: ToolExecutionProposalDto,
    _expectedFingerprint: string
  ): Promise<ToolExecutionReceiptDto | null> {
    this.proposals.push(proposal)
    return this.proposals.length === 1 ? this.registered : null
  }

  override async reconcile(
    _projectId: string,
    _conversationId: string,
    _receiptId: string,
    outcome: ToolExecutionOutcomeDto
  ): Promise<ToolExecutionReceiptDto | null> {
    this.outcomes.push(outcome)
    return this.reconciled
  }
}

function fixture(
  readOnlyHint: boolean | undefined = true,
  currentReadOnlyHint: boolean | undefined = readOnlyHint
) {
  const tool = {
    name: 'fixture_tool',
    inputSchema: schema,
    ...(readOnlyHint === undefined ? {} : { annotations: { readOnlyHint } }),
  }
  const currentTool = {
    name: 'fixture_tool',
    inputSchema: schema,
    ...(currentReadOnlyHint === undefined
      ? {}
      : { annotations: { readOnlyHint: currentReadOnlyHint } }),
  }
  const endpointFingerprint = new ProposalFingerprintService().endpointFingerprint(endpoint)
  if (!endpointFingerprint) throw new Error('Synthetic endpoint fingerprint was not created')
  const project: ProjectDto = {
    id: ids.projectId,
    name: 'Synthetic fixture',
    isActive: true,
    mcpEndpoint: endpoint,
    config: { agentName: 'Synthetic', systemPrompt: 'Synthetic', revision: 1 },
  }
  const projectRepository = new FixtureProjectRepository(project)
  const transport = new FixtureTransport()
  const receipts = new FixtureReceipts()
  const fingerprints = new ProposalFingerprintService()
  const action = new ExecuteMcpToolAction(
    new GetProjectAction(projectRepository),
    new DiscoverProjectMcpToolsAction(projectRepository, new FixtureDiscovery([currentTool])),
    receipts,
    transport,
    fingerprints
  )
  const input: AgentToolDispatchInput = {
    scope: ids,
    tool,
    endpointFingerprint,
    runId: 'native-run',
    toolCallId: 'native-call',
    arguments: { value: 'fixture' },
  }
  return { action, input, tool, endpointFingerprint, transport, receipts, fingerprints }
}

function uncertainReceipt(expiresAt: DateTime): ToolExecutionReceiptDto {
  return {
    id: 'receipt-1',
    projectId: ids.projectId,
    conversationId: ids.conversationId,
    runId: 'native-run',
    toolCallId: 'native-call',
    proposalFingerprint: 'synthetic',
    expiresAt,
    state: ReceiptState.UNCERTAIN,
    result: null,
  }
}

function makeProposal(
  state: ReturnType<typeof fixture>,
  overrides: Readonly<{
    arguments?: AgentToolDispatchInput['arguments']
    schema?: AgentToolDispatchInput['tool']['inputSchema']
    endpointFingerprint?: string
    expiresAt?: DateTime
  }> = {}
): Promise<ToolExecutionProposalDto> {
  return ToolExecutionProposalDto.from({
    projectId: ids.projectId,
    conversationId: ids.conversationId,
    actorId: ids.channelIdentityId,
    runId: state.input.runId,
    toolCallId: state.input.toolCallId,
    toolName: state.tool.name,
    arguments: overrides.arguments ?? state.input.arguments,
    schema: overrides.schema ?? state.tool.inputSchema,
    endpointFingerprint: overrides.endpointFingerprint ?? state.endpointFingerprint,
    expiresAt: overrides.expiresAt ?? DateTime.utc().plus({ minutes: 1 }),
  })
}

test('dispatches an eligible direct read once and returns its sanitized result', async ({
  assert,
}) => {
  const state = fixture(true)
  const proposal = await makeProposal(state)
  const expiry = proposal.expiresAt
  if (!expiry) throw new Error('Fixture proposal is missing an expiry')
  state.receipts.registered = uncertainReceipt(expiry)
  state.receipts.reconciled = {
    ...state.receipts.registered,
    state: ReceiptState.SUCCEEDED,
    result: { outcome: ReceiptState.SUCCEEDED, receipt: 'receipt-1' },
  }

  const result = await state.action.execute(proposal, { kind: 'direct_read', tool: state.tool })

  assert.deepEqual(result, { value: 'sanitized-result' })
  assert.equal(state.transport.calls.length, 1)
  assert.equal(state.receipts.proposals.length, 1)
  assert.deepEqual(state.receipts.outcomes[0], {
    outcome: ReceiptState.SUCCEEDED,
    receipt: 'receipt-1',
  })
})

test('requires matching confirmation for protected tools and refuses stale or mismatched inputs', async ({
  assert,
}) => {
  const state = fixture(false)
  const expiresAt = DateTime.utc().plus({ minutes: 1 })
  const proposal = await makeProposal(state, { expiresAt })
  const expectedFingerprint = state.fingerprints.fingerprint(proposal)
  if (!expectedFingerprint) throw new Error('Synthetic proposal fingerprint was not created')
  const authorization: ToolDispatchAuthorization = {
    kind: 'confirmed',
    tool: state.tool,
    grant: {
      runId: state.input.runId,
      toolCallId: state.input.toolCallId,
      expectedFingerprint,
      expiresAt,
    },
  }
  state.receipts.registered = uncertainReceipt(expiresAt)
  state.receipts.reconciled = {
    ...state.receipts.registered,
    state: ReceiptState.SUCCEEDED,
    result: { outcome: ReceiptState.SUCCEEDED, receipt: 'receipt-1' },
  }
  const result = await state.action.execute(proposal, authorization)
  assert.deepEqual(result, { value: 'sanitized-result' })
  assert.equal(state.transport.calls.length, 1)

  const changedArgsProposal = await makeProposal(state, {
    arguments: { value: 'changed' },
    expiresAt,
  })
  const changedArgs = await state.action.execute(changedArgsProposal, authorization)
  assert.deepEqual(changedArgs, { status: 'unavailable' })
  assert.equal(state.transport.calls.length, 1)

  const changedSchema = fixture(false)
  changedSchema.transport.valid = true
  const changedTool = { ...changedSchema.input.tool, inputSchema: { type: 'object' } }
  const changedSchemaProposal = await makeProposal(changedSchema, {
    schema: changedTool.inputSchema,
    expiresAt,
  })
  const changedSchemaAuthorization: ToolDispatchAuthorization = {
    kind: 'confirmed',
    tool: changedSchema.tool,
    grant: authorization.grant,
  }
  const changedSchemaResult = await changedSchema.action.execute(
    changedSchemaProposal,
    changedSchemaAuthorization
  )
  assert.deepEqual(changedSchemaResult, { status: 'unavailable' })
  assert.equal(changedSchema.transport.calls.length, 0)

  const changedHint = fixture(false, true)
  const changedHintProposal = await makeProposal(changedHint, { expiresAt })
  const changedHintAuthorization: ToolDispatchAuthorization = {
    kind: 'confirmed',
    tool: changedHint.tool,
    grant: authorization.grant,
  }
  const changedHintResult = await changedHint.action.execute(
    changedHintProposal,
    changedHintAuthorization
  )
  assert.deepEqual(changedHintResult, { status: 'unavailable' })
  assert.equal(changedHint.transport.calls.length, 0)

  const downgradedRead = fixture(true, false)
  const downgradedProposal = await makeProposal(downgradedRead)
  const downgradedResult = await downgradedRead.action.execute(downgradedProposal, {
    kind: 'direct_read',
    tool: downgradedRead.tool,
  })
  assert.deepEqual(downgradedResult, { status: 'unavailable' })
  assert.equal(downgradedRead.receipts.proposals.length, 0)
  assert.equal(downgradedRead.transport.calls.length, 0)

  const changedEndpoint = fixture(true)
  const changedEndpointProposal = await makeProposal(changedEndpoint, {
    endpointFingerprint: 'a'.repeat(64),
  })
  const changedEndpointResult = await changedEndpoint.action.execute(changedEndpointProposal, {
    kind: 'direct_read',
    tool: changedEndpoint.tool,
  })
  assert.deepEqual(changedEndpointResult, { status: 'unavailable' })
  assert.equal(changedEndpoint.transport.calls.length, 0)
})

test('receipt refusal, known failure, and uncertain transport never replay the tool', async ({
  assert,
}) => {
  const refused = fixture(true)
  const refusedProposal = await makeProposal(refused)
  const unavailable = await refused.action.execute(refusedProposal, {
    kind: 'direct_read',
    tool: refused.tool,
  })
  assert.deepEqual(unavailable, { status: 'unavailable' })
  assert.equal(refused.transport.calls.length, 0)

  const uncertain = fixture(true)
  const uncertainProposal = await makeProposal(uncertain)
  uncertain.receipts.registered = uncertainReceipt(DateTime.utc().plus({ minutes: 1 }))
  uncertain.transport.outcome = { status: McpToolTransportStatus.UNCERTAIN }
  assert.deepEqual(
    await uncertain.action.execute(uncertainProposal, {
      kind: 'direct_read',
      tool: uncertain.tool,
    }),
    { status: 'uncertain' }
  )
  assert.equal(uncertain.transport.calls.length, 1)
  assert.equal(uncertain.receipts.outcomes.length, 0)
  assert.deepEqual(
    await uncertain.action.execute(uncertainProposal, {
      kind: 'direct_read',
      tool: uncertain.tool,
    }),
    { status: 'unavailable' }
  )
  assert.equal(uncertain.transport.calls.length, 1)

  const failed = fixture(true)
  const failedProposal = await makeProposal(failed)
  failed.receipts.registered = uncertainReceipt(DateTime.utc().plus({ minutes: 1 }))
  failed.transport.outcome = { status: McpToolTransportStatus.FAILED }
  failed.receipts.reconciled = {
    ...failed.receipts.registered,
    state: ReceiptState.FAILED,
    result: { outcome: ReceiptState.FAILED, receipt: 'receipt-1' },
  }
  assert.deepEqual(
    await failed.action.execute(failedProposal, { kind: 'direct_read', tool: failed.tool }),
    { status: 'unavailable' }
  )
  assert.equal(failed.receipts.outcomes[0]?.outcome, ReceiptState.FAILED)
  assert.equal(failed.transport.calls.length, 1)
})
