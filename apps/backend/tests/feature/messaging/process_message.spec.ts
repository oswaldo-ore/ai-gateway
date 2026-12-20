import { randomUUID } from 'node:crypto'
import app from '@adonisjs/core/services/app'
import db from '@adonisjs/lucid/services/db'
import { test } from '@japa/runner'
import { AgentReplyContract } from '../../../src/modules/ai/application/contracts/agent_reply.contract.js'
import { AgentProposalContract } from '../../../src/modules/ai/application/contracts/agent_proposal.contract.js'
import { ApproveAgentProposalContract } from '../../../src/modules/ai/application/contracts/approve_agent_proposal.contract.js'
import { AgentReplyStatus } from '../../../src/modules/ai/application/enums/agent_reply_status.enum.js'
import type { AgentReplyDto } from '../../../src/modules/ai/application/dtos/agent_reply.dto.js'
import type { AgentTurnDto } from '../../../src/modules/ai/application/dtos/agent_turn.dto.js'
import type { AgentApprovalTurn } from '../../../src/modules/ai/application/types/agent_approval_turn.type.js'
import { CreateProjectAction } from '../../../src/modules/projects/application/actions/create_project.action.js'
import { CreateProjectDto } from '../../../src/modules/projects/application/dtos/create_project.dto.js'
import { WhatsappAccountRepository } from '../../../src/modules/channels/infrastructure/repositories/whatsapp_account.repository.js'
import { ReceiveWhatsappMessageAction } from '../../../src/modules/messaging/application/actions/receive_whatsapp_message.action.js'
import { ReceiveWhatsappMessageDto } from '../../../src/modules/messaging/application/dtos/receive_whatsapp_message.dto.js'
import { ProcessMessageAction } from '../../../src/modules/messaging/application/actions/process_message.action.js'
import { ProcessMessageDto } from '../../../src/modules/messaging/application/dtos/process_message.dto.js'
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
import type { AgentConversationScopeDto } from '../../../src/modules/ai/application/dtos/agent_conversation_scope.dto.js'
import type { NativePendingToolCall } from '../../../src/modules/ai/application/types/native_pending_tool_call.type.js'

class NoPendingProposal extends AgentProposalContract {
  async pending(_scope: AgentConversationScopeDto): Promise<NativePendingToolCall | null> {
    return null
  }

  async decline(_scope: AgentConversationScopeDto, _call: NativePendingToolCall): Promise<boolean> {
    return false
  }
}

class NoApproval extends ApproveAgentProposalContract {
  async approve(_input: AgentApprovalTurn): Promise<AgentReplyDto> {
    throw new Error('Unexpected proposal approval in this fixture.')
  }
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

test('runs the bound inbound worker once and atomically persists text intent with completion', async ({
  assert,
}) => {
  const suffix = randomUUID()
  const createProject = await app.container.make(CreateProjectAction)
  const project = await createProject.execute(
    await CreateProjectDto.from({
      name: `Inbound ${suffix}`,
      agentName: 'Synthetic',
      systemPrompt: 'Synthetic prompt',
    })
  )
  const account = await new WhatsappAccountRepository().create(project.id, `inbound-${suffix}`)
  if (!account) throw new Error('Fixture account creation failed.')
  await db.from('whatsapp_accounts').where('id', account.id).update({ status: 'CONNECTED' })

  const repliedTexts: string[] = []
  const fakeAgent = new (class extends AgentReplyContract {
    async reply(input: AgentTurnDto): Promise<AgentReplyDto> {
      repliedTexts.push(input.text)
      return { status: AgentReplyStatus.TEXT, text: `synthetic response:${input.text}` }
    }
  })()
  const container = app.container
  container.swap(AgentReplyContract, () => fakeAgent)
  container.swap(AgentProposalContract, () => new NoPendingProposal())
  container.swap(ApproveAgentProposalContract, () => new NoApproval())
  container.swap(WhatsappProviderContract, () => new SyntheticWhatsappProvider())
  try {
    const receive = await app.container.make(ReceiveWhatsappMessageAction)
    const input = await ReceiveWhatsappMessageDto.from({
      projectId: project.id,
      accountId: account.id,
      fromMe: false,
      providerMessageId: `incoming-${suffix}`,
      remoteJid: '123456@lid',
      remoteJidAlt: '15551234567@s.whatsapp.net',
      text: 'hello',
    })
    const duplicateResults = await Promise.all([receive.execute(input), receive.execute(input)])
    assert.deepEqual(duplicateResults, [true, true])
    const second = await ReceiveWhatsappMessageDto.from({
      ...input,
      providerMessageId: `incoming-second-${suffix}`,
      text: 'second',
    })
    assert.isTrue(await receive.execute(second))

    let inbound:
      | {
          id: string
          status: string
          conversation_id: string
          attempt_count: number
        }
      | undefined
    let secondInbound:
      | {
          id: string
          status: string
          conversation_id: string
          attempt_count: number
        }
      | undefined
    let outbound:
      | {
          id: string
          conversation_id: string
          recipient_e164: string
          status: string
          text: string
        }
      | undefined
    let outboundMessages: { conversation_id: string; status: string; text: string }[] = []
    // The shared worker may still be processing the preceding webhook fixture.
    const deadline = Date.now() + 15_000
    while (Date.now() < deadline) {
      inbound = await db
        .from('messages')
        .where('project_id', project.id)
        .where('provider_message_id', `incoming-${suffix}`)
        .first()
      outbound = await db
        .from('messages')
        .where('project_id', project.id)
        .where('direction', 'OUT')
        .where('text', 'synthetic response:hello')
        .first()
      secondInbound = await db
        .from('messages')
        .where('project_id', project.id)
        .where('provider_message_id', `incoming-second-${suffix}`)
        .first()
      outboundMessages = await db
        .from('messages')
        .where('project_id', project.id)
        .where('direction', 'OUT')
        .whereIn('text', ['synthetic response:hello', 'synthetic response:second'])
        .orderBy('created_at', 'asc')
      if (
        inbound?.status === 'PROCESSED' &&
        secondInbound?.status === 'PROCESSED' &&
        outboundMessages.length === 2 &&
        outboundMessages.every(({ status }) => status === 'SENT')
      )
        break
      await new Promise<void>((resolve) => setTimeout(resolve, 50))
    }

    assert.equal(inbound?.status, 'PROCESSED')
    assert.equal(inbound?.attempt_count, 1)
    assert.equal(secondInbound?.status, 'PROCESSED')
    assert.equal(secondInbound?.attempt_count, 1)
    assert.exists(outbound)
    assert.equal(outbound?.status, 'SENT')
    assert.equal(outbound?.conversation_id, inbound?.conversation_id)
    assert.equal(outbound?.recipient_e164, '+15551234567')
    assert.equal(outboundMessages[0]?.text, 'synthetic response:hello')
    assert.equal(outboundMessages[1]?.text, 'synthetic response:second')
    assert.equal(outboundMessages[0]?.conversation_id, outboundMessages[1]?.conversation_id)
    assert.equal(repliedTexts.filter((text) => text === 'hello').length, 1)
    assert.equal(repliedTexts.filter((text) => text === 'second').length, 1)
    const processMessage = await app.container.make(ProcessMessageAction)
    const mismatch = await processMessage.execute(
      await ProcessMessageDto.from({
        projectId: project.id,
        accountId: randomUUID(),
        identityId: randomUUID(),
        conversationId: inbound?.conversation_id,
        messageId: inbound?.id,
      })
    )
    assert.deepEqual(mismatch, { status: 'scopeUnavailable' })
    assert.equal(
      await db
        .from('messages')
        .where('project_id', project.id)
        .where('provider_message_id', `incoming-${suffix}`)
        .count('* as total')
        .first()
        .then((row) => Number(row?.total)),
      1
    )
  } finally {
    container.restore(AgentReplyContract)
    container.restore(AgentProposalContract)
    container.restore(ApproveAgentProposalContract)
    container.restore(WhatsappProviderContract)
  }
})

test('closes an expired processing claim as uncertain without invoking generation', async ({
  assert,
}) => {
  const suffix = randomUUID()
  const createProject = await app.container.make(CreateProjectAction)
  const project = await createProject.execute(
    await CreateProjectDto.from({
      name: `Expired inbound ${suffix}`,
      agentName: 'Synthetic',
      systemPrompt: 'Synthetic prompt',
    })
  )
  const account = await new WhatsappAccountRepository().create(project.id, `expired-${suffix}`)
  if (!account) throw new Error('Fixture account creation failed.')
  const ids = await db.transaction(async (trx) => {
    const identity = await new ChannelIdentityRepository().findOrCreate(
      project.id,
      account.id,
      '15551234567@s.whatsapp.net',
      trx
    )
    const conversation = await new ConversationRepository().findOrCreateOpen(
      project.id,
      identity,
      trx
    )
    const [message] = await trx
      .table('messages')
      .insert({
        project_id: project.id,
        conversation_id: conversation,
        recipient_e164: null,
        direction: 'IN',
        provider_message_id: `expired-${suffix}`,
        dedup_key: `expired-${suffix}`,
        kind: 'TEXT',
        text: 'must not replay',
        status: 'PROCESSING',
        attempt_count: 1,
        claim_token: randomUUID(),
        claimed_until: new Date(Date.now() - 1000),
      })
      .returning('id')
    return { identity, conversation, messageId: message.id }
  })
  let generated = false
  const previous = app.container
  const fakeAgent = new (class extends AgentReplyContract {
    async reply(_input: AgentTurnDto): Promise<AgentReplyDto> {
      generated = true
      return { status: AgentReplyStatus.TEXT, text: 'must not be used' }
    }
  })()
  previous.swap(AgentReplyContract, () => fakeAgent)
  previous.swap(AgentProposalContract, () => new NoPendingProposal())
  previous.swap(ApproveAgentProposalContract, () => new NoApproval())
  try {
    const processMessage = await previous.make(ProcessMessageAction)
    const result = await processMessage.execute(
      await ProcessMessageDto.from({
        projectId: project.id,
        accountId: account.id,
        identityId: ids.identity,
        conversationId: ids.conversation,
        messageId: ids.messageId,
      })
    )
    assert.deepEqual(result, { status: 'uncertain' })
    assert.isFalse(generated)
    const inbound = await db.from('messages').where('id', ids.messageId).first()
    assert.equal(inbound?.status, 'PROCESSED')
    assert.equal(inbound?.attempt_count, 2)
    assert.isNull(inbound?.claim_token)
    assert.equal(
      await db
        .from('messages')
        .where('project_id', project.id)
        .where('direction', 'OUT')
        .count('* as total')
        .first()
        .then((row) => Number(row?.total)),
      0
    )
  } finally {
    previous.restore(AgentReplyContract)
    previous.restore(AgentProposalContract)
    previous.restore(ApproveAgentProposalContract)
  }
})

test('fails closed on an unmapped LID before any agent invocation', async ({ assert }) => {
  const suffix = randomUUID()
  const createProject = await app.container.make(CreateProjectAction)
  const project = await createProject.execute(
    await CreateProjectDto.from({
      name: `Unmapped LID ${suffix}`,
      agentName: 'Synthetic',
      systemPrompt: 'Synthetic prompt',
    })
  )
  const account = await new WhatsappAccountRepository().create(project.id, `lid-${suffix}`)
  if (!account) throw new Error('Fixture account creation failed.')
  let generated = 0
  const fakeAgent = new (class extends AgentReplyContract {
    async reply(_input: AgentTurnDto): Promise<AgentReplyDto> {
      generated += 1
      return { status: AgentReplyStatus.TEXT, text: 'must not run' }
    }
  })()
  app.container.swap(AgentReplyContract, () => fakeAgent)
  app.container.swap(AgentProposalContract, () => new NoPendingProposal())
  app.container.swap(ApproveAgentProposalContract, () => new NoApproval())
  try {
    const receive = await app.container.make(ReceiveWhatsappMessageAction)
    const suffixMessageId = `lid-${suffix}`
    assert.isTrue(
      await receive.execute(
        await ReceiveWhatsappMessageDto.from({
          projectId: project.id,
          accountId: account.id,
          fromMe: false,
          providerMessageId: suffixMessageId,
          remoteJid: '123456@lid',
          text: 'hello',
        })
      )
    )
    let inbound: { status: string } | undefined
    const deadline = Date.now() + 15_000
    while (Date.now() < deadline) {
      inbound = await db
        .from('messages')
        .where('project_id', project.id)
        .where('provider_message_id', suffixMessageId)
        .first()
      if (inbound?.status === 'PROCESSED') break
      await new Promise<void>((resolve) => setTimeout(resolve, 50))
    }
    assert.equal(inbound?.status, 'PROCESSED')
    assert.equal(generated, 0)
    assert.equal(
      await db
        .from('messages')
        .where('project_id', project.id)
        .where('direction', 'OUT')
        .count('* as total')
        .first()
        .then((row) => Number(row?.total)),
      0
    )
  } finally {
    app.container.restore(AgentReplyContract)
    app.container.restore(AgentProposalContract)
    app.container.restore(ApproveAgentProposalContract)
  }
})

test('claims only once under contention and rolls back completion if the outbound insert fails', async ({
  assert,
}) => {
  const suffix = randomUUID().replaceAll('-', '')
  const functionName = `f0501_abort_${suffix}`
  const triggerName = `f0501_abort_trigger_${suffix}`
  const createProject = await app.container.make(CreateProjectAction)
  const project = await createProject.execute(
    await CreateProjectDto.from({
      name: `Rollback inbound ${suffix}`,
      agentName: 'Synthetic',
      systemPrompt: 'Synthetic prompt',
    })
  )
  const account = await new WhatsappAccountRepository().create(project.id, `rollback-${suffix}`)
  if (!account) throw new Error('Fixture account creation failed.')
  const ids = await db.transaction(async (trx) => {
    const identity = await new ChannelIdentityRepository().findOrCreate(
      project.id,
      account.id,
      '15551234567@s.whatsapp.net',
      trx
    )
    const conversation = await new ConversationRepository().findOrCreateOpen(
      project.id,
      identity,
      trx
    )
    const [message] = await trx
      .table('messages')
      .insert({
        project_id: project.id,
        conversation_id: conversation,
        recipient_e164: null,
        direction: 'IN',
        provider_message_id: `rollback-${suffix}`,
        dedup_key: `rollback-${suffix}`,
        kind: 'TEXT',
        text: 'rollback response',
        status: 'RECEIVED',
        attempt_count: 0,
      })
      .returning('id')
    return { identity, conversation, messageId: message.id }
  })
  await db.rawQuery(`
    CREATE FUNCTION public.${functionName}() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      IF NEW.project_id = '${project.id}' AND NEW.direction = 'OUT' THEN
        RAISE EXCEPTION 'synthetic outbound insert failure';
      END IF;
      RETURN NEW;
    END
    $$
  `)
  await db.rawQuery(
    `CREATE TRIGGER ${triggerName} BEFORE INSERT ON messages FOR EACH ROW EXECUTE FUNCTION public.${functionName}()`
  )
  const started = Promise.withResolvers<void>()
  const continueGeneration = Promise.withResolvers<void>()
  let calls = 0
  const fakeContract = new (class extends AgentReplyContract {
    async reply(_input: AgentTurnDto): Promise<AgentReplyDto> {
      calls += 1
      started.resolve()
      await continueGeneration.promise
      return { status: AgentReplyStatus.TEXT, text: 'rollback response' }
    }
  })()
  app.container.swap(AgentReplyContract, () => fakeContract)
  app.container.swap(AgentProposalContract, () => new NoPendingProposal())
  app.container.swap(ApproveAgentProposalContract, () => new NoApproval())
  try {
    const action = await app.container.make(ProcessMessageAction)
    const input = await ProcessMessageDto.from({
      projectId: project.id,
      accountId: account.id,
      identityId: ids.identity,
      conversationId: ids.conversation,
      messageId: ids.messageId,
    })
    const first = assert.rejects(() => action.execute(input), /synthetic outbound insert failure/)
    try {
      await Promise.race([started.promise, first])
      assert.isTrue(calls === 1)
      assert.deepEqual(await action.execute(input), { status: 'contention' })
      assert.equal(calls, 1)
    } finally {
      continueGeneration.resolve()
      await first
    }
    const inbound = await db.from('messages').where('id', ids.messageId).first()
    assert.equal(inbound?.status, 'PROCESSING')
    assert.isNotNull(inbound?.claim_token)
    assert.equal(
      await db
        .from('messages')
        .where('project_id', project.id)
        .where('direction', 'OUT')
        .count('* as total')
        .first()
        .then((row) => Number(row?.total)),
      0
    )
  } finally {
    app.container.restore(AgentReplyContract)
    app.container.restore(AgentProposalContract)
    app.container.restore(ApproveAgentProposalContract)
    await db.rawQuery(`DROP TRIGGER IF EXISTS ${triggerName} ON messages`)
    await db.rawQuery(`DROP FUNCTION IF EXISTS public.${functionName}()`)
  }
})
