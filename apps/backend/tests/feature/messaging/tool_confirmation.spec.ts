import { randomUUID } from 'node:crypto'
import { DateTime } from 'luxon'
import app from '@adonisjs/core/services/app'
import db from '@adonisjs/lucid/services/db'
import { test } from '@japa/runner'
import { AgentProposalContract } from '../../../src/modules/ai/application/contracts/agent_proposal.contract.js'
import { ApproveAgentProposalContract } from '../../../src/modules/ai/application/contracts/approve_agent_proposal.contract.js'
import { AgentReplyContract } from '../../../src/modules/ai/application/contracts/agent_reply.contract.js'
import { AgentReplyStatus } from '../../../src/modules/ai/application/enums/agent_reply_status.enum.js'
import type { AgentConversationScopeDto } from '../../../src/modules/ai/application/dtos/agent_conversation_scope.dto.js'
import type { AgentReplyDto } from '../../../src/modules/ai/application/dtos/agent_reply.dto.js'
import type { AgentTurnDto } from '../../../src/modules/ai/application/dtos/agent_turn.dto.js'
import type { AgentApprovalTurn } from '../../../src/modules/ai/application/types/agent_approval_turn.type.js'
import type { NativePendingToolCall } from '../../../src/modules/ai/application/types/native_pending_tool_call.type.js'
import { CreateProjectAction } from '../../../src/modules/projects/application/actions/create_project.action.js'
import { CreateProjectDto } from '../../../src/modules/projects/application/dtos/create_project.dto.js'
import { McpDiscoveryContract } from '../../../src/modules/projects/application/contracts/mcp_discovery.contract.js'
import type { DiscoveredMcpToolDto } from '../../../src/modules/projects/application/dtos/discovered_mcp_tool.dto.js'
import { ProposalFingerprintService } from '../../../src/modules/mcp/application/services/proposal_fingerprint.service.js'
import { ToolExecutionProposalDto } from '../../../src/modules/mcp/application/dtos/tool_execution_proposal.dto.js'
import { WhatsappAccountRepository } from '../../../src/modules/channels/infrastructure/repositories/whatsapp_account.repository.js'
import { ChannelIdentityRepository } from '../../../src/modules/messaging/infrastructure/repositories/channel_identity.repository.js'
import { ConversationRepository } from '../../../src/modules/messaging/infrastructure/repositories/conversation.repository.js'
import { WhatsappProviderContract } from '../../../src/modules/channels/application/contracts/whatsapp_provider.contract.js'
import { WhatsappSendOutcome } from '../../../src/modules/channels/application/enums/whatsapp_send_outcome.enum.js'
import type {
  ProviderResult,
  WhatsappOperationResult,
  WhatsappQrResult,
  WhatsappTextSendResult,
} from '../../../src/modules/channels/application/contracts/whatsapp_provider.contract.js'
import { ProcessMessageAction } from '../../../src/modules/messaging/application/actions/process_message.action.js'
import { ProcessMessageDto } from '../../../src/modules/messaging/application/dtos/process_message.dto.js'

const endpoint = 'https://mcp.example.test/f0502-public'
const tool: DiscoveredMcpToolDto = {
  name: 'fixture_lookup',
  description: 'Synthetic lookup.',
  inputSchema: {
    type: 'object',
    properties: { query: { type: 'string' } },
    required: ['query'],
    additionalProperties: false,
  },
  annotations: { readOnlyHint: false },
}
const nativeCall: NativePendingToolCall = {
  runId: 'synthetic-run',
  toolCallId: 'synthetic-call',
  toolName: tool.name,
  args: { query: 'exact value' },
}

class SyntheticWhatsappProvider extends WhatsappProviderContract {
  isConfigured(): boolean {
    return true
  }

  async provision(): Promise<ProviderResult> {
    throw new Error('Unexpected synthetic provisioning')
  }

  async requestQr(): Promise<WhatsappQrResult> {
    throw new Error('Unexpected synthetic QR request')
  }

  async disconnect(): Promise<WhatsappOperationResult> {
    throw new Error('Unexpected synthetic disconnect')
  }

  async reconnect(): Promise<WhatsappQrResult> {
    throw new Error('Unexpected synthetic reconnect')
  }

  async sendText(): Promise<WhatsappTextSendResult> {
    return { outcome: WhatsappSendOutcome.SENT, providerMessageId: `synthetic-${randomUUID()}` }
  }
}

class SyntheticPendingProposal extends AgentProposalContract {
  current: NativePendingToolCall | null = null
  declines = 0

  async pending(_scope: AgentConversationScopeDto): Promise<NativePendingToolCall | null> {
    return this.current
  }

  async decline(_scope: AgentConversationScopeDto, call: NativePendingToolCall): Promise<boolean> {
    if (
      !this.current ||
      this.current.runId !== call.runId ||
      this.current.toolCallId !== call.toolCallId
    ) {
      return false
    }
    this.declines += 1
    this.current = null
    return true
  }
}

class SyntheticApproval extends ApproveAgentProposalContract {
  readonly calls: AgentApprovalTurn[] = []
  nextReply: AgentReplyDto = {
    status: AgentReplyStatus.TEXT,
    text: 'synthetic approved result',
  }

  constructor(private readonly proposals: SyntheticPendingProposal) {
    super()
  }

  async approve(input: AgentApprovalTurn): Promise<AgentReplyDto> {
    this.calls.push(input)
    this.proposals.current = null
    const reply = this.nextReply
    this.nextReply = { status: AgentReplyStatus.TEXT, text: 'synthetic approved result' }
    if (reply.status === AgentReplyStatus.PROPOSAL) {
      this.proposals.current = {
        runId: reply.runId,
        toolCallId: reply.toolCallId,
        toolName: reply.toolName,
        args: reply.args,
      }
    }
    return reply
  }
}

test('persists a confirmation presentation and returns a bound candidate only for its exact Evolution quote', async ({
  assert,
}) => {
  const suffix = randomUUID()
  const createProject = await app.container.make(CreateProjectAction)
  const project = await createProject.execute(
    await CreateProjectDto.from({
      name: `Tool confirmation ${suffix}`,
      agentName: 'Synthetic',
      systemPrompt: 'Synthetic only',
      mcpEndpoint: endpoint,
    })
  )
  const account = await new WhatsappAccountRepository().create(project.id, `confirm-${suffix}`)
  if (!account) throw new Error('Fixture account creation failed.')
  await db.from('whatsapp_accounts').where('id', account.id).update({ status: 'CONNECTED' })
  const identities = new ChannelIdentityRepository()
  const conversations = new ConversationRepository()
  const ids = await db.transaction(async (trx) => {
    const identityId = await identities.findOrCreate(
      project.id,
      account.id,
      '15551234567@s.whatsapp.net',
      trx
    )
    const conversationId = await conversations.findOrCreateOpen(project.id, identityId, trx)
    return { identityId, conversationId }
  })
  const fingerprints = new ProposalFingerprintService()
  const endpointFingerprint = fingerprints.endpointFingerprint(endpoint)
  if (!endpointFingerprint) throw new Error('Synthetic endpoint fingerprint failed.')
  const proposals = new SyntheticPendingProposal()
  const approval = new SyntheticApproval(proposals)
  let replyCalls = 0
  let nextReply: AgentReplyDto = {
    status: AgentReplyStatus.PROPOSAL,
    runId: nativeCall.runId,
    toolCallId: nativeCall.toolCallId,
    toolName: nativeCall.toolName,
    args: nativeCall.args,
    inputSchema: tool.inputSchema,
    endpointFingerprint,
  }
  const reply = new (class extends AgentReplyContract {
    async reply(_input: AgentTurnDto): Promise<AgentReplyDto> {
      replyCalls += 1
      if (nextReply.status === AgentReplyStatus.PROPOSAL) proposals.current = nativeCall
      return nextReply
    }
  })()
  const discovery = new (class extends McpDiscoveryContract {
    async discover() {
      return { status: 'ok' as const, tools: [tool] }
    }
  })()
  const container = app.container
  container.swap(AgentReplyContract, () => reply)
  container.swap(AgentProposalContract, () => proposals)
  container.swap(ApproveAgentProposalContract, () => approval)
  container.swap(McpDiscoveryContract, () => discovery)
  container.swap(WhatsappProviderContract, () => new SyntheticWhatsappProvider())

  const insertInbound = async (providerMessageId: string, text: string) => {
    const [message] = await db
      .table('messages')
      .insert({
        project_id: project.id,
        conversation_id: ids.conversationId,
        recipient_e164: null,
        direction: 'IN',
        provider_message_id: providerMessageId,
        dedup_key: providerMessageId,
        kind: 'TEXT',
        text,
        status: 'RECEIVED',
        attempt_count: 0,
      })
      .returning('id')
    const id = message?.id
    if (typeof id !== 'string') throw new Error('Synthetic inbound message was not persisted.')
    return id
  }
  try {
    const action = await container.make(ProcessMessageAction)
    const process = async (messageId: string, replyToProviderMessageId?: string) =>
      action.execute(
        await ProcessMessageDto.from({
          projectId: project.id,
          accountId: account.id,
          identityId: ids.identityId,
          conversationId: ids.conversationId,
          messageId,
          ...(replyToProviderMessageId ? { replyToProviderMessageId } : {}),
        })
      )
    const initialId = await insertInbound(`incoming-${suffix}`, 'run lookup')
    const presentation = await process(initialId)
    assert.equal(presentation.status, 'confirmationPresented')
    assert.equal(replyCalls, 1)
    const outbound = await db
      .from('messages')
      .where('project_id', project.id)
      .where('conversation_id', ids.conversationId)
      .where('direction', 'OUT')
      .whereLike('dedup_key', 'confirmation:%')
      .first()
    assert.exists(outbound)
    assert.include(outbound?.text ?? '', '/confirmar')
    assert.match(outbound?.dedup_key ?? '', /^confirmation:[0-9a-f]{64}$/u)

    const providerAcceptedAt = DateTime.utc().minus({ minutes: 1 })
    await db
      .from('messages')
      .where('id', outbound?.id)
      .update({
        status: 'SENT',
        provider_message_id: `provider-confirmation-${suffix}`,
        updated_at: providerAcceptedAt.toSQL(),
      })
    const affirmationId = await insertInbound(`affirm-${suffix}`, 'Sí, confirmo')
    const approved = await process(affirmationId, `provider-confirmation-${suffix}`)
    assert.deepEqual(approved, { status: 'text', text: 'synthetic approved result' })
    assert.equal(approval.calls.length, 1)
    const confirmedConversation = await db
      .from('conversations')
      .where('id', ids.conversationId)
      .first()
    assert.deepEqual(approval.calls[0]?.scope, {
      projectId: project.id,
      channelIdentityId: ids.identityId,
      conversationId: ids.conversationId,
      threadKey: confirmedConversation?.thread_key,
    })
    assert.equal(approval.calls[0]?.runId, nativeCall.runId)
    assert.equal(approval.calls[0]?.toolCallId, nativeCall.toolCallId)
    assert.deepEqual(approval.calls[0]?.arguments, nativeCall.args)
    assert.equal(approval.calls[0]?.tool.name, tool.name)
    const exactConfirmedProposal = await ToolExecutionProposalDto.from({
      projectId: project.id,
      conversationId: ids.conversationId,
      actorId: ids.identityId,
      runId: nativeCall.runId,
      toolCallId: nativeCall.toolCallId,
      toolName: tool.name,
      arguments: nativeCall.args,
      schema: tool.inputSchema,
      endpointFingerprint,
      expiresAt: providerAcceptedAt.plus({ minutes: 10 }),
    })
    assert.equal(
      approval.calls[0]?.approvalGrant.expectedFingerprint,
      fingerprints.fingerprint(exactConfirmedProposal)
    )
    assert.isTrue(approval.calls[0]?.approvalGrant.expiresAt.isValid)
    assert.equal(proposals.current, null)
    assert.equal(replyCalls, 1)
    assert.equal(proposals.declines, 0)
    assert.equal(
      await db
        .from('messages')
        .where('project_id', project.id)
        .where('direction', 'OUT')
        .count('* as total')
        .first()
        .then((row) => Number(row?.total)),
      2
    )

    proposals.current = nativeCall
    const ambiguousId = await insertInbound(`ambiguous-${suffix}`, 'Tal vez sí')
    const ambiguous = await process(ambiguousId, `provider-confirmation-${suffix}`)
    assert.equal(ambiguous.status, 'confirmationAmbiguous')
    assert.equal(approval.calls.length, 1)
    assert.equal(replyCalls, 1)

    await db
      .from('messages')
      .where('id', outbound?.id)
      .update({ updated_at: DateTime.utc().minus({ minutes: 11 }).toSQL() })
    const expiredId = await insertInbound(`expired-${suffix}`, 'Sí, confirmo')
    const expired = await process(expiredId, `provider-confirmation-${suffix}`)
    assert.equal(expired.status, 'confirmationExpired')
    assert.equal(approval.calls.length, 1)
    assert.equal(replyCalls, 1)

    const cancelId = await insertInbound(`cancel-${suffix}`, '/cancelar')
    proposals.current = nativeCall
    await db
      .from('messages')
      .where('id', outbound?.id)
      .update({ updated_at: DateTime.utc().minus({ minutes: 1 }).toSQL() })
    const cancelled = await process(cancelId, `provider-confirmation-${suffix}`)
    assert.equal(cancelled.status, 'confirmationCancelled')
    assert.equal(proposals.declines, 1)
    assert.equal(proposals.current, null)
    let confirmationReplies: { text: string; status: string }[] = []
    const deliveryDeadline = Date.now() + 15_000
    while (Date.now() < deliveryDeadline) {
      confirmationReplies = await db
        .from('messages')
        .where('project_id', project.id)
        .where('conversation_id', ids.conversationId)
        .where('direction', 'OUT')
        .select('text', 'status')
      if (
        confirmationReplies.length === 5 &&
        confirmationReplies.every(({ status }) => status === 'SENT')
      )
        break
      await new Promise<void>((resolve) => setTimeout(resolve, 50))
    }
    const followUpReplies = confirmationReplies.filter(({ text }) => text !== outbound?.text)
    assert.lengthOf(followUpReplies, 4)
    assert.isTrue(followUpReplies.every(({ status }) => status === 'SENT'))
    assert.isTrue(followUpReplies.some(({ text }) => text === 'synthetic approved result'))
    assert.isTrue(followUpReplies.some(({ text }) => text.includes('no es inequívoca')))
    assert.isTrue(followUpReplies.some(({ text }) => text.includes('La confirmación venció')))
    assert.isTrue(followUpReplies.some(({ text }) => text.includes('La solicitud fue cancelada')))

    const staleConfirmationId = await insertInbound(`stale-${suffix}`, 'Sí, confirmo')
    const staleConfirmation = await process(staleConfirmationId, `provider-confirmation-${suffix}`)
    assert.equal(staleConfirmation.status, 'confirmationStale')
    assert.equal(replyCalls, 1)
    assert.equal(approval.calls.length, 1)

    nextReply = { status: AgentReplyStatus.TEXT, text: 'respuesta a la nueva consulta' }
    const unrelatedReplyId = await insertInbound(`unrelated-${suffix}`, 'Tengo otra pregunta')
    const unrelatedReply = await process(unrelatedReplyId, `provider-confirmation-${suffix}`)
    assert.deepEqual(unrelatedReply, {
      status: 'text',
      text: 'respuesta a la nueva consulta',
    })
    assert.equal(replyCalls, 2)

    const continuedCall: NativePendingToolCall = {
      runId: 'continued-run',
      toolCallId: 'continued-call',
      toolName: tool.name,
      args: { query: 'continued exact value' },
    }
    approval.nextReply = {
      status: AgentReplyStatus.PROPOSAL,
      runId: continuedCall.runId,
      toolCallId: continuedCall.toolCallId,
      toolName: continuedCall.toolName,
      args: continuedCall.args,
      inputSchema: tool.inputSchema,
      endpointFingerprint,
    }
    proposals.current = nativeCall
    const continueId = await insertInbound(`continue-${suffix}`, 'Sí, confirmo')
    const continued = await process(continueId, `provider-confirmation-${suffix}`)
    assert.equal(continued.status, 'confirmationPresented')
    assert.equal(approval.calls.length, 2)
    if (continued.status !== 'confirmationPresented')
      throw new Error('Synthetic continuation did not produce a fresh confirmation presentation.')

    const continuedPresentation = await db
      .from('messages')
      .where('project_id', project.id)
      .where('conversation_id', ids.conversationId)
      .where('direction', 'OUT')
      .where('dedup_key', `confirmation:${continued.operationFingerprint}`)
      .first()
    assert.exists(continuedPresentation)
    assert.notEqual(continuedPresentation?.dedup_key, outbound?.dedup_key)
    const continuedProviderId = `provider-continued-${suffix}`
    await db
      .from('messages')
      .where('id', continuedPresentation?.id)
      .update({
        status: 'SENT',
        provider_message_id: continuedProviderId,
        updated_at: DateTime.utc().minus({ minutes: 1 }).toSQL(),
      })

    const staleContinuationId = await insertInbound(`stale-continue-${suffix}`, 'Sí, confirmo')
    const staleContinuation = await process(staleContinuationId, `provider-confirmation-${suffix}`)
    assert.equal(staleContinuation.status, 'confirmationMismatch')
    assert.equal(approval.calls.length, 2)

    const exactContinuationId = await insertInbound(`exact-continue-${suffix}`, 'Sí, confirmo')
    const exactContinuation = await process(exactContinuationId, continuedProviderId)
    assert.deepEqual(exactContinuation, {
      status: 'text',
      text: 'synthetic approved result',
    })
    assert.equal(approval.calls.length, 3)
  } finally {
    container.restore(AgentReplyContract)
    container.restore(AgentProposalContract)
    container.restore(ApproveAgentProposalContract)
    container.restore(McpDiscoveryContract)
    container.restore(WhatsappProviderContract)
  }
})
