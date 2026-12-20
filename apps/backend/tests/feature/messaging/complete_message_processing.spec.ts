import { randomUUID } from 'node:crypto'
import app from '@adonisjs/core/services/app'
import db from '@adonisjs/lucid/services/db'
import { test } from '@japa/runner'
import { CreateProjectAction } from '../../../src/modules/projects/application/actions/create_project.action.js'
import { CreateProjectDto } from '../../../src/modules/projects/application/dtos/create_project.dto.js'
import { WhatsappAccountRepository } from '../../../src/modules/channels/infrastructure/repositories/whatsapp_account.repository.js'
import { WhatsappProviderContract } from '../../../src/modules/channels/application/contracts/whatsapp_provider.contract.js'
import { WhatsappSendOutcome } from '../../../src/modules/channels/application/enums/whatsapp_send_outcome.enum.js'
import type {
  ProviderResult,
  WhatsappOperationResult,
  WhatsappQrResult,
  WhatsappTextSendResult,
} from '../../../src/modules/channels/application/contracts/whatsapp_provider.contract.js'
import { CompleteMessageProcessingAction } from '../../../src/modules/messaging/application/actions/complete_message_processing.action.js'
import { CompleteMessageProcessingDto } from '../../../src/modules/messaging/application/dtos/complete_message_processing.dto.js'
import { DeliverMessageJob } from '../../../src/modules/messaging/infrastructure/jobs/deliver_message.job.js'
import { ChannelIdentityRepository } from '../../../src/modules/messaging/infrastructure/repositories/channel_identity.repository.js'
import { ConversationRepository } from '../../../src/modules/messaging/infrastructure/repositories/conversation.repository.js'
import { UpdateWhatsappMessageStatusAction } from '../../../src/modules/messaging/application/actions/update_whatsapp_message_status.action.js'
import { UpdateWhatsappMessageStatusDto } from '../../../src/modules/messaging/application/dtos/update_whatsapp_message_status.dto.js'
import { EvolutionClient } from '../../../src/modules/channels/infrastructure/clients/evolution.client.js'
import type { EvolutionTransport } from '../../../src/modules/channels/infrastructure/clients/evolution.client.js'
import { WhatsappMessageStatus } from '../../../src/modules/messaging/application/enums/whatsapp_message_status.enum.js'

class SyntheticWhatsappProvider extends WhatsappProviderContract {
  calls = 0
  readonly providerMessageId = `synthetic-${randomUUID()}`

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
    this.calls += 1
    return { outcome: WhatsappSendOutcome.SENT, providerMessageId: this.providerMessageId }
  }
}

test('atomically persists the outbound intent and only its identifiers in the outbound queue', async ({
  assert,
}) => {
  const suffix = randomUUID()
  const createProject = await app.container.make(CreateProjectAction)
  const project = await createProject.execute(
    await CreateProjectDto.from({
      name: `Outbound completion ${suffix}`,
      agentName: 'Synthetic',
      systemPrompt: 'Synthetic completion fixture',
    })
  )
  const account = await new WhatsappAccountRepository().create(project.id, `complete-${suffix}`)
  if (!account) throw new Error('Synthetic WhatsApp account creation failed.')
  await db.from('whatsapp_accounts').where('id', account.id).update({ status: 'CONNECTED' })
  const claimToken = randomUUID()

  const fixture = await db.transaction(async (trx) => {
    const identityId = await new ChannelIdentityRepository().findOrCreate(
      project.id,
      account.id,
      '15551234567@s.whatsapp.net',
      trx
    )
    const conversationId = await new ConversationRepository().findOrCreateOpen(
      project.id,
      identityId,
      trx
    )
    const messageId = randomUUID()
    await trx.table('messages').insert({
      id: messageId,
      project_id: project.id,
      conversation_id: conversationId,
      recipient_e164: null,
      direction: 'IN',
      provider_message_id: `inbound-${suffix}`,
      dedup_key: `inbound-${suffix}`,
      kind: 'TEXT',
      text: 'synthetic inbound',
      status: 'PROCESSING',
      attempt_count: 1,
      claim_token: claimToken,
      claimed_until: new Date(Date.now() + 60_000),
    })
    return { conversationId, messageId }
  })

  const syntheticProvider = new SyntheticWhatsappProvider()
  app.container.swap(WhatsappProviderContract, () => syntheticProvider)
  try {
    const complete = await app.container.make(CompleteMessageProcessingAction)
    assert.isTrue(
      await complete.execute(
        await CompleteMessageProcessingDto.from({
          projectId: project.id,
          messageId: fixture.messageId,
          conversationId: fixture.conversationId,
          claimToken,
          replyText: 'synthetic outbound',
          recipientE164: '+15551234567',
        })
      )
    )

    const outbound = await db
      .from('messages')
      .where('project_id', project.id)
      .where('conversation_id', fixture.conversationId)
      .where('direction', 'OUT')
      .first()
    assert.exists(outbound)
    const job = await db
      .from('pgboss.job')
      .where('name', 'whatsapp-outbound')
      .whereRaw("data->>'messageId' = ?", [outbound?.id])
      .select('data')
      .first()
    assert.deepEqual(job?.data, {
      projectId: project.id,
      messageId: outbound?.id,
    })
    const deliveryDeadline = Date.now() + 15_000
    let delivered = await db.from('messages').where('id', outbound?.id).first()
    while (delivered?.status !== 'SENT' && Date.now() < deliveryDeadline) {
      await new Promise<void>((resolve) => setTimeout(resolve, 50))
      delivered = await db.from('messages').where('id', outbound?.id).first()
    }
    assert.equal(delivered?.status, 'SENT')
    assert.equal(delivered?.provider_message_id, syntheticProvider.providerMessageId)
    assert.equal(syntheticProvider.calls, 1)
  } finally {
    app.container.restore(WhatsappProviderContract)
  }
})

test('bound delivery records one-shot provider outcomes and fails closed for wrong-scope or stale claims', async ({
  assert,
}) => {
  const suffix = randomUUID()
  const createProject = await app.container.make(CreateProjectAction)
  const project = await createProject.execute(
    await CreateProjectDto.from({
      name: `Delivery outcomes ${suffix}`,
      agentName: 'Synthetic',
      systemPrompt: 'Synthetic delivery fixture',
    })
  )
  const account = await new WhatsappAccountRepository().create(project.id, `outcome-${suffix}`)
  if (!account) throw new Error('Synthetic WhatsApp account creation failed.')
  await db.from('whatsapp_accounts').where('id', account.id).update({ status: 'CONNECTED' })
  const identityId = await db.transaction(async (trx) =>
    new ChannelIdentityRepository().findOrCreate(
      project.id,
      account.id,
      '15551234567@s.whatsapp.net',
      trx
    )
  )
  const conversationId = await db.transaction(async (trx) =>
    new ConversationRepository().findOrCreateOpen(project.id, identityId, trx)
  )

  let mode: 'accepted' | 'rejected' | 'lost' = 'accepted'
  let calls = 0
  let providerMessageId = ''
  const transport: EvolutionTransport = async () => {
    calls += 1
    if (mode === 'lost') throw new Error('Synthetic lost response')
    if (mode === 'rejected') return new Response('Synthetic provider rejection', { status: 401 })
    return Response.json({ key: { id: providerMessageId, fromMe: true } }, { status: 201 })
  }
  const provider = new EvolutionClient(transport, {
    apiUrl: 'https://evolution.invalid',
    apiKey: 'synthetic-api-key',
    webhookSecret: 'synthetic-webhook-secret',
  })
  app.container.swap(WhatsappProviderContract, () => provider)
  try {
    const job = await app.container.make(DeliverMessageJob)
    const insertOutbound = async (
      name: string,
      status: 'PENDING_SEND' | 'SENDING',
      claimedUntil: Date | null = null
    ): Promise<string> => {
      const [inserted] = await db
        .table('messages')
        .insert({
          project_id: project.id,
          conversation_id: conversationId,
          recipient_e164: '+15551234567',
          direction: 'OUT',
          provider_message_id: null,
          dedup_key: `delivery-${name}-${suffix}`,
          kind: 'TEXT',
          text: `Synthetic ${name}`,
          status,
          attempt_count: 0,
          ...(status === 'SENDING'
            ? { claim_token: randomUUID(), claimed_until: claimedUntil }
            : {}),
        })
        .returning('id')
      if (typeof inserted?.id !== 'string')
        throw new Error('Synthetic outbound fixture missing ID.')
      return inserted.id
    }
    const handle = (messageId: string, projectId = project.id) =>
      job.handle({ projectId, messageId })

    providerMessageId = `accepted-${suffix}`
    const acceptedId = await insertOutbound('accepted', 'PENDING_SEND')
    await Promise.all([handle(acceptedId), handle(acceptedId)])
    let accepted = await db.from('messages').where('id', acceptedId).first()
    assert.equal(accepted?.status, 'SENT')
    assert.equal(accepted?.provider_message_id, providerMessageId)
    assert.equal(accepted?.attempt_count, 1)
    assert.equal(calls, 1)
    const acceptedUpdatedAt = String(accepted?.updated_at)

    await handle(acceptedId)
    const duplicateAccepted = await db.from('messages').where('id', acceptedId).first()
    assert.equal(String(duplicateAccepted?.updated_at), acceptedUpdatedAt)
    assert.equal(calls, 1)

    const receiptAction = await app.container.make(UpdateWhatsappMessageStatusAction)
    await receiptAction.execute(
      await UpdateWhatsappMessageStatusDto.from({
        projectId: project.id,
        fromMe: true,
        providerMessageId,
        status: 'ERROR',
      })
    )
    accepted = await db.from('messages').where('id', acceptedId).first()
    assert.equal(accepted?.status, 'SENT')
    assert.equal(String(accepted?.updated_at), acceptedUpdatedAt)
    assert.equal(calls, 1)

    mode = 'rejected'
    const rejectedId = await insertOutbound('rejected', 'PENDING_SEND')
    await handle(rejectedId)
    let rejected = await db.from('messages').where('id', rejectedId).first()
    assert.equal(rejected?.status, 'FAILED')
    assert.isNull(rejected?.provider_message_id)
    assert.equal(rejected?.attempt_count, 1)
    const rejectedUpdatedAt = String(rejected?.updated_at)
    await handle(rejectedId)
    rejected = await db.from('messages').where('id', rejectedId).first()
    assert.equal(String(rejected?.updated_at), rejectedUpdatedAt)
    assert.equal(calls, 2)

    mode = 'lost'
    const lostId = await insertOutbound('lost-response', 'PENDING_SEND')
    await handle(lostId)
    let lost = await db.from('messages').where('id', lostId).first()
    assert.equal(lost?.status, 'FAILED')
    assert.isNull(lost?.provider_message_id)
    assert.equal(lost?.attempt_count, 1)
    const lostUpdatedAt = String(lost?.updated_at)
    await handle(lostId)
    lost = await db.from('messages').where('id', lostId).first()
    assert.equal(String(lost?.updated_at), lostUpdatedAt)
    assert.equal(calls, 3)

    mode = 'accepted'
    const disconnectedId = await insertOutbound('disconnected-account', 'PENDING_SEND')
    await db.from('whatsapp_accounts').where('id', account.id).update({ status: 'DISCONNECTED' })
    await handle(disconnectedId)
    const disconnected = await db.from('messages').where('id', disconnectedId).first()
    assert.equal(disconnected?.status, WhatsappMessageStatus.FAILED)
    assert.equal(disconnected?.attempt_count, 0)
    assert.equal(calls, 3)
    await db.from('whatsapp_accounts').where('id', account.id).update({ status: 'CONNECTED' })

    const invalidRecipientId = await insertOutbound('invalid-recipient', 'PENDING_SEND')
    await db.from('messages').where('id', invalidRecipientId).update({ recipient_e164: '+0123' })
    await handle(invalidRecipientId)
    const invalidRecipient = await db.from('messages').where('id', invalidRecipientId).first()
    assert.equal(invalidRecipient?.status, WhatsappMessageStatus.FAILED)
    assert.equal(invalidRecipient?.attempt_count, 0)
    assert.equal(calls, 3)

    const wrongTenantId = await insertOutbound('wrong-tenant', 'PENDING_SEND')
    await handle(wrongTenantId, randomUUID())
    const wrongTenant = await db.from('messages').where('id', wrongTenantId).first()
    assert.equal(wrongTenant?.status, WhatsappMessageStatus.PENDING_SEND)
    assert.equal(wrongTenant?.attempt_count, 0)
    assert.equal(calls, 3)

    const activeId = await insertOutbound('active-claim', 'SENDING', new Date(Date.now() + 60_000))
    const activeBefore = await db.from('messages').where('id', activeId).first()
    await handle(activeId)
    const activeAfter = await db.from('messages').where('id', activeId).first()
    assert.equal(activeAfter?.status, WhatsappMessageStatus.SENDING)
    assert.equal(activeAfter?.claim_token, activeBefore?.claim_token)
    assert.equal(activeAfter?.attempt_count, 0)
    assert.equal(calls, 3)

    const staleId = await insertOutbound('stale-claim', 'SENDING', new Date(Date.now() - 1_000))
    await handle(staleId)
    const stale = await db.from('messages').where('id', staleId).first()
    assert.equal(stale?.status, WhatsappMessageStatus.FAILED)
    assert.isNull(stale?.claim_token)
    assert.isNull(stale?.claimed_until)
    assert.equal(stale?.attempt_count, 0)
    await handle(staleId)
    assert.equal(calls, 3)
  } finally {
    app.container.restore(WhatsappProviderContract)
  }
})
