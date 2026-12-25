import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { ValidationError } from '@vinejs/vine'
import { GenerateAgentReplyAction } from '../../../src/modules/ai/application/actions/generate_agent_reply.action.js'
import type { GenerateAgentReplyDto } from '../../../src/modules/ai/application/dtos/generate_agent_reply.dto.js'
import type { AgentReplyDto } from '../../../src/modules/ai/application/dtos/agent_reply.dto.js'
import type { AgentTurnDto } from '../../../src/modules/ai/application/dtos/agent_turn.dto.js'
import { AgentReplyContract } from '../../../src/modules/ai/application/contracts/agent_reply.contract.js'
import { AgentProposalContract } from '../../../src/modules/ai/application/contracts/agent_proposal.contract.js'
import { ApproveAgentProposalContract } from '../../../src/modules/ai/application/contracts/approve_agent_proposal.contract.js'
import type { AgentApprovalTurn } from '../../../src/modules/ai/application/types/agent_approval_turn.type.js'
import type { AgentConversationScopeDto } from '../../../src/modules/ai/application/dtos/agent_conversation_scope.dto.js'
import type { NativePendingToolCall } from '../../../src/modules/ai/application/types/native_pending_tool_call.type.js'
import { AgentConversationScopeRepository } from '../../../src/modules/ai/infrastructure/repositories/agent_conversation_scope.repository.js'
import { GetProjectAction } from '../../../src/modules/projects/application/actions/get_project.action.js'
import { DiscoverProjectMcpToolsAction } from '../../../src/modules/projects/application/actions/discover_project_mcp_tools.action.js'
import { McpDiscoveryContract } from '../../../src/modules/projects/application/contracts/mcp_discovery.contract.js'
import { ProjectRepository } from '../../../src/modules/projects/infrastructure/repositories/project.repository.js'
import { AgentReplyStatus } from '../../../src/modules/ai/application/enums/agent_reply_status.enum.js'
import { ProcessMessageAction } from '../../../src/modules/messaging/application/actions/process_message.action.js'
import { ResolveConfirmationBindingAction } from '../../../src/modules/messaging/application/actions/resolve_confirmation_binding.action.js'
import { CompleteMessageProcessingAction } from '../../../src/modules/messaging/application/actions/complete_message_processing.action.js'
import { ProcessMessageDto } from '../../../src/modules/messaging/application/dtos/process_message.dto.js'
import { InboundClaimStatus } from '../../../src/modules/messaging/application/enums/inbound_claim_status.enum.js'
import { MessageRepository } from '../../../src/modules/messaging/infrastructure/repositories/message.repository.js'
import { ChannelIdentityRepository } from '../../../src/modules/messaging/infrastructure/repositories/channel_identity.repository.js'
import { ConversationRepository } from '../../../src/modules/messaging/infrastructure/repositories/conversation.repository.js'
import { WhatsappInboundQueue } from '../../../src/modules/messaging/infrastructure/queues/whatsapp_inbound.queue.js'
import { CancelToolConfirmationAction } from '../../../src/modules/mcp/application/actions/cancel_tool_confirmation.action.js'
import { ProposalFingerprintService } from '../../../src/modules/mcp/application/services/proposal_fingerprint.service.js'
import { RequestToolConfirmationAction } from '../../../src/modules/mcp/application/actions/request_tool_confirmation.action.js'
import { ToolExecutionRepository } from '../../../src/modules/mcp/infrastructure/repositories/tool_execution.repository.js'
import { ToolExecutionProposalDto } from '../../../src/modules/mcp/application/dtos/tool_execution_proposal.dto.js'
import { ConfirmToolExecutionAction } from '../../../src/modules/mcp/application/actions/confirm_tool_execution.action.js'
import { McpToolTransportContract } from '../../../src/modules/mcp/application/contracts/mcp_tool_transport.contract.js'
import type { McpToolTransportInput } from '../../../src/modules/mcp/application/types/mcp_tool_transport_input.type.js'
import type { McpToolTransportOutcome } from '../../../src/modules/mcp/application/types/mcp_tool_transport_outcome.type.js'
import { McpToolTransportStatus } from '../../../src/modules/mcp/application/enums/mcp_tool_transport_status.enum.js'
import { DateTime } from 'luxon'
import type { ProjectDto } from '../../../src/modules/projects/application/dtos/project.dto.js'
import type { ProjectMcpDiscoveryDto } from '../../../src/modules/projects/application/dtos/project_mcp_discovery.dto.js'
import type { PresentedToolConfirmation } from '../../../src/modules/messaging/application/types/presented_tool_confirmation.type.js'
import type { DiscoveredMcpToolDto } from '../../../src/modules/projects/application/dtos/discovered_mcp_tool.dto.js'

const claimToken = randomUUID()

class FakeProposalContract extends AgentProposalContract {
  current: NativePendingToolCall | null = null
  declineCount = 0
  declineOutcome = true

  async pending(_scope: AgentConversationScopeDto): Promise<NativePendingToolCall | null> {
    return this.current
  }

  async decline(): Promise<boolean> {
    this.declineCount += 1
    if (!this.declineOutcome) return false
    this.current = null
    return true
  }
}

class FakeApprovalContract extends ApproveAgentProposalContract {
  calls: AgentApprovalTurn[] = []
  reply: AgentReplyDto = { status: AgentReplyStatus.TEXT, text: 'approved fixture result' }

  async approve(input: AgentApprovalTurn): Promise<AgentReplyDto> {
    this.calls.push(input)
    return this.reply
  }
}

class FixtureTransport extends McpToolTransportContract {
  validArguments(): boolean {
    return true
  }

  async dispatch(_input: McpToolTransportInput): Promise<McpToolTransportOutcome> {
    return { status: McpToolTransportStatus.FAILED }
  }
}

function payload() {
  return {
    projectId: randomUUID(),
    accountId: randomUUID(),
    identityId: randomUUID(),
    conversationId: randomUUID(),
    messageId: randomUUID(),
  }
}

function fakeAgent(
  reply: AgentReplyDto,
  execution: { count: number } = { count: 0 }
): GenerateAgentReplyAction {
  const projects = new ProjectRepository()
  const discovery = new (class extends McpDiscoveryContract {
    async discover() {
      return { status: 'connectionFailed' as const }
    }
  })()
  const agentReply = new (class extends AgentReplyContract {
    async reply(_input: AgentTurnDto): Promise<AgentReplyDto> {
      return reply
    }
  })()
  return new (class extends GenerateAgentReplyAction {
    constructor() {
      super(
        new GetProjectAction(projects),
        new DiscoverProjectMcpToolsAction(projects, discovery),
        agentReply,
        new AgentConversationScopeRepository()
      )
    }
    override async execute(_input: GenerateAgentReplyDto): Promise<AgentReplyDto> {
      execution.count += 1
      return reply
    }
  })()
}

const confirmationTool: DiscoveredMcpToolDto = {
  name: 'fixture_tool',
  description: 'Synthetic tool.',
  inputSchema: {
    type: 'object',
    properties: { value: { type: 'string' } },
    required: ['value'],
    additionalProperties: false,
  },
  annotations: { readOnlyHint: false },
}

const pendingCall: NativePendingToolCall = {
  runId: 'native-run',
  toolCallId: 'native-call',
  toolName: confirmationTool.name,
  args: { value: 'exact' },
}

async function confirmationHarness(
  text: string,
  options: Readonly<{
    quoted?: string
    presentedAt?: DateTime
    fingerprint?: string
    presented?: boolean
    confirmationFails?: boolean
  }> = {}
) {
  const quoted = options.quoted ?? 'provider-confirmation'
  const input = await ProcessMessageDto.from({ ...payload(), replyToProviderMessageId: quoted })
  const messages = new FakeMessageRepository()
  messages.claimedText = text
  const proposalContract = new FakeProposalContract()
  proposalContract.current = pendingCall
  const endpoint = 'https://mcp.example.test/public'
  const fingerprints = new ProposalFingerprintService()
  const proposal = await ToolExecutionProposalDto.from({
    projectId: input.projectId,
    conversationId: input.conversationId,
    actorId: input.identityId,
    runId: pendingCall.runId,
    toolCallId: pendingCall.toolCallId,
    toolName: pendingCall.toolName,
    arguments: pendingCall.args,
    schema: confirmationTool.inputSchema,
    endpointFingerprint: fingerprints.endpointFingerprint(endpoint) ?? '',
    expiresAt: null,
  })
  const operationFingerprint = fingerprints.operationFingerprint(proposal)
  messages.presented =
    options.presented === false
      ? null
      : {
          operationFingerprint: options.fingerprint ?? operationFingerprint ?? '',
          presentedAt: options.presentedAt ?? DateTime.utc().minus({ minutes: 1 }),
        }
  const project: ProjectDto = {
    id: input.projectId,
    name: 'Fixture project',
    isActive: true,
    mcpEndpoint: endpoint,
    config: { agentName: 'Fixture', systemPrompt: 'Synthetic', revision: 1 },
  }
  const executions = { count: 0 }
  const action = processAction(
    messages,
    fakeAgent({ status: AgentReplyStatus.TEXT, text: 'unused' }, executions),
    {
      proposalContract,
      project,
      ...(options.confirmationFails ? { confirmationFails: true } : {}),
      discovery: {
        status: 'ok',
        tools: [confirmationTool],
        endpointFingerprint: fingerprints.endpointFingerprint(endpoint) ?? '',
      },
    }
  )
  return {
    input,
    messages,
    proposalContract,
    approvalContract: action.approvalContract,
    fingerprints,
    executions,
    operationFingerprint,
    action: action.action,
  }
}

type CompleteInboundInput = Parameters<MessageRepository['completeInbound']>[0]

class FakeMessageRepository extends MessageRepository {
  readonly completed: CompleteInboundInput[] = []
  presented: PresentedToolConfirmation | null = null
  presentedProviderMessageId: string | null = 'provider-confirmation'
  claimedText = 'hello'
  completionError: Error | null = null

  constructor() {
    super(new ChannelIdentityRepository(), new ConversationRepository(), new WhatsappInboundQueue())
  }

  override async claimInbound() {
    return {
      status: InboundClaimStatus.CLAIMED as const,
      claimToken,
      text: this.claimedText,
      threadKey: 'thread',
      recipientE164: '+15551234567',
    }
  }

  override async completeInbound(value: CompleteInboundInput) {
    if (this.completionError) throw this.completionError
    this.completed.push(value)
    return true
  }

  override async findPresentedConfirmation(
    _projectId: string,
    _conversationId: string,
    providerMessageId: string
  ): Promise<PresentedToolConfirmation | null> {
    return providerMessageId === this.presentedProviderMessageId ? this.presented : null
  }
}

type ProcessOverrides = Readonly<{
  proposalContract?: FakeProposalContract
  approvalContract?: FakeApprovalContract
  confirmationFails?: boolean
  project?: ProjectDto | null
  discovery?: ProjectMcpDiscoveryDto
}>

function processAction(
  messages: MessageRepository,
  agent: GenerateAgentReplyAction,
  overrides: ProcessOverrides = {}
) {
  const projectRepository = new ProjectRepository()
  const proposalContract = overrides.proposalContract ?? new FakeProposalContract()
  const approvalContract = overrides.approvalContract ?? new FakeApprovalContract()
  const discoveryContract = new (class extends McpDiscoveryContract {
    async discover() {
      return { status: 'connectionFailed' as const }
    }
  })()
  const discovery = new (class extends DiscoverProjectMcpToolsAction {
    override async execute() {
      return overrides.discovery ?? { status: 'connectionFailed' as const, message: 'fixture' }
    }
  })(projectRepository, discoveryContract)
  const projects = new (class extends GetProjectAction {
    override async execute() {
      return overrides.project ?? null
    }
  })(projectRepository)
  const fingerprints = new ProposalFingerprintService()
  const receipts = new (class extends ToolExecutionRepository {
    override async find() {
      return null
    }
  })()
  const cancel = new CancelToolConfirmationAction(proposalContract, receipts)
  const transport = new FixtureTransport()
  const confirm = overrides.confirmationFails
    ? new (class extends ConfirmToolExecutionAction {
        override async execute() {
          return null
        }
      })(projects, discovery, proposalContract, approvalContract, receipts, transport, fingerprints)
    : new ConfirmToolExecutionAction(
        projects,
        discovery,
        proposalContract,
        approvalContract,
        receipts,
        transport,
        fingerprints
      )
  const resolveConfirmationBinding = new ResolveConfirmationBindingAction(
    messages,
    projects,
    discovery,
    fingerprints
  )
  return {
    action: new ProcessMessageAction(
      messages,
      agent,
      proposalContract,
      new RequestToolConfirmationAction(fingerprints),
      cancel,
      confirm,
      new CompleteMessageProcessingAction(messages),
      resolveConfirmationBinding
    ),
    proposalContract,
    approvalContract,
    fingerprints,
  }
}

test('validates queue identity and atomically completes replies and unavailable notices', async ({
  assert,
}) => {
  await assert.rejects(
    () => ProcessMessageDto.from({ ...payload(), messageId: 'invalid' }),
    ValidationError
  )
  const input = await ProcessMessageDto.from(payload())
  let completed:
    | Readonly<{ claimToken: string; replyText: string | null; recipientE164: string | null }>
    | undefined
  const messages = new (class extends MessageRepository {
    constructor() {
      super(
        new ChannelIdentityRepository(),
        new ConversationRepository(),
        new WhatsappInboundQueue()
      )
    }
    override async claimInbound() {
      return {
        status: InboundClaimStatus.CLAIMED as const,
        claimToken,
        text: 'hello',
        threadKey: 'thread',
        recipientE164: '+15551234567',
      }
    }
    override async completeInbound(value: {
      projectId: string
      messageId: string
      conversationId: string
      claimToken: string
      replyText: string | null
      recipientE164: string | null
    }) {
      completed = {
        claimToken: value.claimToken,
        replyText: value.replyText,
        recipientE164: value.recipientE164,
      }
      return true
    }
  })()
  const replies: { reply: AgentReplyDto; expectedText: string }[] = [
    { reply: { status: AgentReplyStatus.TEXT, text: 'answer' }, expectedText: 'answer' },
    {
      reply: { status: AgentReplyStatus.GENERATION_UNAVAILABLE },
      expectedText: 'No pude generar una respuesta en este momento.',
    },
    {
      reply: { status: AgentReplyStatus.DISCOVERY_UNAVAILABLE },
      expectedText: 'No pude consultar las herramientas en este momento.',
    },
  ]
  for (const { reply, expectedText } of replies) {
    completed = undefined
    const execution = { count: 0 }
    const result = await processAction(messages, fakeAgent(reply, execution)).action.execute(input)
    assert.deepEqual(result, reply)
    assert.equal(execution.count, 1)
    assert.deepEqual(completed, {
      claimToken,
      replyText: expectedText,
      recipientE164: '+15551234567',
    })
  }
})

test('persists one exact confirmation presentation for a fresh native proposal', async ({
  assert,
}) => {
  const input = await ProcessMessageDto.from(payload())
  let completed:
    Readonly<{ replyText: string | null; confirmationFingerprint?: string }> | undefined
  const messages = new (class extends MessageRepository {
    constructor() {
      super(
        new ChannelIdentityRepository(),
        new ConversationRepository(),
        new WhatsappInboundQueue()
      )
    }
    override async claimInbound() {
      return {
        status: InboundClaimStatus.CLAIMED as const,
        claimToken,
        text: 'do it',
        threadKey: 'thread',
        recipientE164: '+15551234567',
      }
    }
    override async completeInbound(value: {
      projectId: string
      messageId: string
      conversationId: string
      claimToken: string
      replyText: string | null
      recipientE164: string | null
      confirmationFingerprint?: string
    }) {
      completed = {
        replyText: value.replyText,
        confirmationFingerprint: value.confirmationFingerprint,
      }
      return true
    }
  })()
  const agent = fakeAgent({
    status: AgentReplyStatus.PROPOSAL,
    runId: 'run-exact',
    toolCallId: 'call-exact',
    toolName: 'lookup',
    args: { query: 'x' },
    inputSchema: { type: 'object' },
    endpointFingerprint: 'a'.repeat(64),
  })
  const result = await processAction(messages, agent).action.execute(input)
  const proposal = await ToolExecutionProposalDto.from({
    projectId: input.projectId,
    conversationId: input.conversationId,
    actorId: input.identityId,
    runId: 'run-exact',
    toolCallId: 'call-exact',
    toolName: 'lookup',
    arguments: { query: 'x' },
    schema: { type: 'object' },
    endpointFingerprint: 'a'.repeat(64),
    expiresAt: null,
  })
  assert.deepEqual(result, {
    status: 'confirmationPresented',
    operationFingerprint: new ProposalFingerprintService().operationFingerprint(proposal),
  })
  assert.include(completed?.replyText ?? '', '/confirmar')
  assert.match(completed?.confirmationFingerprint ?? '', /^[0-9a-f]{64}$/u)
})

test('returns duplicates without invoking the agent', async ({ assert }) => {
  const input = await ProcessMessageDto.from(payload())
  const messages = new (class extends MessageRepository {
    constructor() {
      super(
        new ChannelIdentityRepository(),
        new ConversationRepository(),
        new WhatsappInboundQueue()
      )
    }
    override async claimInbound() {
      return { status: InboundClaimStatus.DUPLICATE as const }
    }
  })()
  const agent = fakeAgent({ status: AgentReplyStatus.TEXT, text: 'unexpected' })
  assert.deepEqual(await processAction(messages, agent).action.execute(input), {
    status: 'duplicate',
  })
})

test('returns pending without outbound text and surfaces retriable claim contention', async ({
  assert,
}) => {
  const input = await ProcessMessageDto.from(payload())
  let completionCount = 0
  const pendingMessages = new (class extends MessageRepository {
    constructor() {
      super(
        new ChannelIdentityRepository(),
        new ConversationRepository(),
        new WhatsappInboundQueue()
      )
    }
    override async claimInbound() {
      return {
        status: InboundClaimStatus.CLAIMED as const,
        claimToken,
        text: 'wait',
        threadKey: 'thread',
        recipientE164: '+15551234567',
      }
    }
    override async completeInbound() {
      completionCount += 1
      return true
    }
  })()
  const pendingAgent = fakeAgent({ status: AgentReplyStatus.PENDING })
  assert.deepEqual(await processAction(pendingMessages, pendingAgent).action.execute(input), {
    status: 'pending',
  })
  assert.equal(completionCount, 1)

  const contendedMessages = new (class extends MessageRepository {
    constructor() {
      super(
        new ChannelIdentityRepository(),
        new ConversationRepository(),
        new WhatsappInboundQueue()
      )
    }
    override async claimInbound() {
      return { status: InboundClaimStatus.CONTENTION as const }
    }
  })()
  assert.deepEqual(await processAction(contendedMessages, pendingAgent).action.execute(input), {
    status: 'contention',
  })
})

test('executes one exact validated confirmation for explicit natural and command replies', async ({
  assert,
}) => {
  for (const text of ['Sí, confirmo', '/confirmar']) {
    const harness = await confirmationHarness(text)
    const result = await harness.action.execute(harness.input)
    assert.deepEqual(result, { status: 'text', text: 'approved fixture result' })
    assert.equal(harness.approvalContract.calls.length, 1)
    const approval = harness.approvalContract.calls[0]
    assert.exists(approval)
    assert.equal(approval?.scope.projectId, harness.input.projectId)
    assert.equal(approval?.scope.channelIdentityId, harness.input.identityId)
    assert.equal(approval?.scope.conversationId, harness.input.conversationId)
    assert.equal(approval?.scope.threadKey, 'thread')
    assert.equal(approval?.runId, pendingCall.runId)
    assert.equal(approval?.toolCallId, pendingCall.toolCallId)
    assert.deepEqual(approval?.arguments, pendingCall.args)
    assert.equal(approval?.tool.name, confirmationTool.name)
    assert.equal(
      approval?.approvalGrant.expectedFingerprint,
      harness.fingerprints.fingerprint(
        await ToolExecutionProposalDto.from({
          projectId: harness.input.projectId,
          conversationId: harness.input.conversationId,
          actorId: harness.input.identityId,
          runId: pendingCall.runId,
          toolCallId: pendingCall.toolCallId,
          toolName: pendingCall.toolName,
          arguments: pendingCall.args,
          schema: confirmationTool.inputSchema,
          endpointFingerprint:
            harness.fingerprints.endpointFingerprint('https://mcp.example.test/public') ?? '',
          expiresAt: harness.messages.presented?.presentedAt.plus({ minutes: 10 }) ?? null,
        })
      )
    )
    assert.equal(harness.executions.count, 0)
    assert.equal(harness.messages.completed[0]?.replyText, 'approved fixture result')
    assert.equal(harness.proposalContract.declineCount, 0)
  }
})

test('cancels only a validly quoted exact pending proposal for explicit natural or command rejection', async ({
  assert,
}) => {
  for (const text of ['No, gracias', '/cancelar']) {
    const harness = await confirmationHarness(text)
    const result = await harness.action.execute(harness.input)
    assert.deepEqual(result, {
      status: 'confirmationCancelled',
      operationFingerprint: harness.messages.presented?.operationFingerprint,
    })
    assert.equal(harness.proposalContract.declineCount, 1)
    assert.include(harness.messages.completed[0]?.replyText ?? '', 'no se ejecutó')
    assert.isUndefined(harness.messages.completed[0]?.confirmationFingerprint)
  }
})

test('handles confirmation, explicit cancellation, and completion failures without continuing work', async ({
  assert,
}) => {
  const confirmation = await confirmationHarness('/confirmar', { confirmationFails: true })
  const failedConfirmation = await confirmation.action.execute(confirmation.input)
  assert.deepEqual(failedConfirmation, { status: 'confirmationUnavailable' })
  assert.equal(confirmation.approvalContract.calls.length, 0)
  assert.include(confirmation.messages.completed[0]?.replyText ?? '', 'No pude completar')
  assert.equal(confirmation.executions.count, 0)

  const rejection = await confirmationHarness('/cancelar')
  rejection.proposalContract.declineOutcome = false
  const failedCancellation = await rejection.action.execute(rejection.input)
  assert.deepEqual(failedCancellation, { status: 'confirmationDeclineFailed' })
  assert.equal(rejection.proposalContract.declineCount, 1)
  assert.isNull(rejection.messages.completed[0]?.replyText)
  assert.equal(rejection.approvalContract.calls.length, 0)

  const completionInput = await ProcessMessageDto.from(payload())
  const completionMessages = new FakeMessageRepository()
  const completionFailure = new Error('Synthetic atomic completion failure')
  completionMessages.completionError = completionFailure
  const generationCount = { count: 0 }
  const completionAction = processAction(
    completionMessages,
    fakeAgent({ status: AgentReplyStatus.TEXT, text: 'Synthetic reply' }, generationCount)
  ).action
  await assert.rejects(() => completionAction.execute(completionInput), completionFailure.message)
  assert.equal(generationCount.count, 1)
  assert.isEmpty(completionMessages.completed)
})

test('declines before generating a changed intent and stops if decline fails', async ({
  assert,
}) => {
  const input = await ProcessMessageDto.from(payload())
  const messages = new FakeMessageRepository()
  messages.claimedText = 'Quiero consultar otro tema'
  const proposalContract = new FakeProposalContract()
  proposalContract.current = pendingCall
  const executions = { count: 0 }
  const action = processAction(
    messages,
    fakeAgent({ status: AgentReplyStatus.TEXT, text: 'respuesta nueva' }, executions),
    { proposalContract }
  ).action
  assert.deepEqual(await action.execute(input), {
    status: 'text',
    text: 'respuesta nueva',
  })
  assert.equal(proposalContract.declineCount, 1)
  assert.equal(executions.count, 1)
  assert.equal(messages.completed[0]?.replyText, 'respuesta nueva')

  const failingMessages = new FakeMessageRepository()
  failingMessages.claimedText = 'Quiero cambiar el tema'
  const failingProposal = new FakeProposalContract()
  failingProposal.current = pendingCall
  failingProposal.decline = async () => {
    failingProposal.declineCount += 1
    return false
  }
  const blockedExecutions = { count: 0 }
  const blocked = processAction(
    failingMessages,
    fakeAgent({ status: AgentReplyStatus.TEXT, text: 'must not generate' }, blockedExecutions),
    { proposalContract: failingProposal }
  ).action
  assert.deepEqual(await blocked.execute(input), { status: 'confirmationChangedIntentFailed' })
  assert.equal(blockedExecutions.count, 0)
})

test('keeps pending calls for stale, expired, mismatched and ambiguous confirmation replies', async ({
  assert,
}) => {
  const scenarios = [
    {
      text: '/confirmar',
      options: { quoted: 'unknown-id', presented: false },
      expected: 'confirmationStale',
    },
    {
      text: '/confirmar',
      options: { presentedAt: DateTime.utc().minus({ minutes: 11 }) },
      expected: 'confirmationExpired',
    },
    {
      text: '/confirmar',
      options: { presentedAt: DateTime.utc().plus({ minutes: 1 }) },
      expected: 'confirmationStale',
    },
    {
      text: '/confirmar',
      options: { fingerprint: 'b'.repeat(64) },
      expected: 'confirmationMismatch',
    },
    { text: 'Tal vez sí', options: {}, expected: 'confirmationAmbiguous' },
  ] as const
  for (const scenario of scenarios) {
    const harness = await confirmationHarness(scenario.text, scenario.options)
    const result = await harness.action.execute(harness.input)
    assert.equal(result.status, scenario.expected)
    assert.equal(harness.proposalContract.declineCount, 0)
    assert.equal(harness.approvalContract.calls.length, 0)
    assert.equal(harness.messages.completed.length, 1)
  }
})

test('requires a provider quote for explicit confirmation and cancellation', async ({ assert }) => {
  for (const text of ['/confirmar', '/cancelar']) {
    const input = await ProcessMessageDto.from(payload())
    const messages = new FakeMessageRepository()
    messages.claimedText = text
    const proposalContract = new FakeProposalContract()
    proposalContract.current = pendingCall
    const action = processAction(
      messages,
      fakeAgent({ status: AgentReplyStatus.TEXT, text: 'must not run' }),
      { proposalContract }
    ).action
    assert.deepEqual(await action.execute(input), { status: 'confirmationStale' })
    assert.equal(proposalContract.declineCount, 0)
  }
})

test('does not treat a stale quoted changed-intent message as permission to replace the proposal', async ({
  assert,
}) => {
  const harness = await confirmationHarness('Quiero otra cosa', { quoted: 'stale-reference' })
  const result = await harness.action.execute(harness.input)
  assert.deepEqual(result, { status: 'confirmationStale' })
  assert.equal(harness.proposalContract.declineCount, 0)
})

test('does not generate for stale confirmations when no native call is pending', async ({
  assert,
}) => {
  for (const text of ['/confirmar', 'No, gracias', 'Tal vez sí']) {
    const hasOldQuote = text === 'Tal vez sí'
    const input = await ProcessMessageDto.from({
      ...payload(),
      ...(hasOldQuote ? { replyToProviderMessageId: 'old-confirmation' } : {}),
    })
    const messages = new FakeMessageRepository()
    messages.claimedText = text
    const executions = { count: 0 }
    const result = await processAction(
      messages,
      fakeAgent({ status: AgentReplyStatus.TEXT, text: 'must not generate' }, executions)
    ).action.execute(input)
    assert.deepEqual(result, { status: 'confirmationStale' })
    assert.equal(executions.count, 0)
  }
})

test('allows ordinary new intent with an unrelated quoted message when no call is pending', async ({
  assert,
}) => {
  const input = await ProcessMessageDto.from({
    ...payload(),
    replyToProviderMessageId: 'unrelated-message',
  })
  const messages = new FakeMessageRepository()
  messages.claimedText = 'Tengo otra pregunta'
  const executions = { count: 0 }
  const result = await processAction(
    messages,
    fakeAgent({ status: AgentReplyStatus.TEXT, text: 'respuesta nueva' }, executions)
  ).action.execute(input)
  assert.deepEqual(result, { status: 'text', text: 'respuesta nueva' })
  assert.equal(executions.count, 1)
})
