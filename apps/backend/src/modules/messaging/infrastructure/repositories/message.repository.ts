import { inject } from '@adonisjs/core'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import { randomUUID } from 'node:crypto'
import { InboundClaimStatus } from '../../application/enums/inbound_claim_status.enum.js'
import { WhatsappMessageDirection } from '../../application/enums/whatsapp_message_direction.enum.js'
import { WhatsappMessageStatus } from '../../application/enums/whatsapp_message_status.enum.js'
import type { WhatsappAccountStatus } from '../../../channels/api.js'
import type { CompleteMessageProcessingDto } from '../../application/dtos/complete_message_processing.dto.js'
import type { DeliverMessageDto } from '../../application/dtos/deliver_message.dto.js'
import type { WhatsappMessageDto } from '../../application/dtos/whatsapp_message.dto.js'
import type { InboundClaim } from '../../application/types/inbound_claim.type.js'
import type { PresentedToolConfirmation } from '../../application/types/presented_tool_confirmation.type.js'
import type { QueuedOutboundReservation } from '../../application/types/queued_outbound_reservation.type.js'
import Message from '../models/message.model.js'
import { ChannelIdentityRepository } from './channel_identity.repository.js'
import { ConversationRepository } from './conversation.repository.js'
import { WhatsappInboundQueue } from '../queues/whatsapp_inbound.queue.js'

@inject()
export class MessageRepository {
  constructor(
    private readonly identities: ChannelIdentityRepository,
    private readonly conversations: ConversationRepository,
    private readonly inboundQueue: WhatsappInboundQueue
  ) {}

  async claimInbound(
    input: Readonly<{
      projectId: string
      accountId: string
      identityId: string
      conversationId: string
      messageId: string
    }>
  ): Promise<InboundClaim> {
    return db.transaction(async (trx) => {
      const row = await trx
        .query<{
          id: string
          status: string
          text: string | null
          thread_key: string
          external_sender_id: string
          claimed_until: Date | string | null
        }>()
        .from('messages as m')
        .join('conversations as c', function () {
          this.on('c.id', '=', 'm.conversation_id').andOn('c.project_id', '=', 'm.project_id')
        })
        .join('channel_identities as i', function () {
          this.on('i.id', '=', 'c.identity_id').andOn('i.project_id', '=', 'c.project_id')
        })
        .where('m.id', input.messageId)
        .where('m.project_id', input.projectId)
        .where('m.conversation_id', input.conversationId)
        .where('m.direction', WhatsappMessageDirection.IN)
        .where('c.identity_id', input.identityId)
        .where('c.status', 'OPEN')
        .where('i.account_id', input.accountId)
        .select(
          'm.id',
          'm.status',
          'm.text',
          'm.claimed_until',
          'c.thread_key',
          'i.external_sender_id'
        )
        .forUpdate()
        .first()
      if (!row) return { status: InboundClaimStatus.SCOPE_UNAVAILABLE }
      if (row.status === WhatsappMessageStatus.PROCESSED) {
        return { status: InboundClaimStatus.DUPLICATE }
      }
      if (row.status === WhatsappMessageStatus.PROCESSING) {
        const until = row.claimed_until === null ? 0 : new Date(row.claimed_until).getTime()
        if (until > Date.now()) return { status: InboundClaimStatus.CONTENTION }
        await trx
          .from('messages')
          .where('id', input.messageId)
          .where('project_id', input.projectId)
          .where('status', WhatsappMessageStatus.PROCESSING)
          .increment('attempt_count', 1)
          .update({
            status: WhatsappMessageStatus.PROCESSED,
            claim_token: null,
            claimed_until: null,
            updated_at: DateTime.utc().toSQL(),
          })
        return { status: InboundClaimStatus.UNCERTAIN }
      }
      if (row.status !== WhatsappMessageStatus.RECEIVED) {
        return { status: InboundClaimStatus.SCOPE_UNAVAILABLE }
      }
      if (
        row.text === null ||
        !/^[1-9][0-9]{1,14}@s\.whatsapp\.net$/u.test(row.external_sender_id)
      ) {
        await trx
          .from('messages')
          .where('id', input.messageId)
          .where('project_id', input.projectId)
          .where('status', WhatsappMessageStatus.RECEIVED)
          .increment('attempt_count', 1)
          .update({
            status: WhatsappMessageStatus.PROCESSED,
            claim_token: null,
            claimed_until: null,
            updated_at: DateTime.utc().toSQL(),
          })
        return {
          status:
            row.text === null
              ? InboundClaimStatus.SCOPE_UNAVAILABLE
              : InboundClaimStatus.UNSUPPORTED_RECIPIENT,
        }
      }

      const claimToken = randomUUID()
      const now = DateTime.utc()
      const claimed = await trx
        .from('messages')
        .where('id', input.messageId)
        .where('project_id', input.projectId)
        .where('conversation_id', input.conversationId)
        .where('direction', WhatsappMessageDirection.IN)
        .where('status', WhatsappMessageStatus.RECEIVED)
        .increment('attempt_count', 1)
        .update({
          status: WhatsappMessageStatus.PROCESSING,
          claim_token: claimToken,
          claimed_until: now.plus({ seconds: 120 }).toSQL(),
          updated_at: now.toSQL(),
        })
        .returning('id')
      if (claimed.length !== 1) return { status: InboundClaimStatus.CONTENTION }
      return {
        status: InboundClaimStatus.CLAIMED,
        claimToken,
        text: row.text,
        threadKey: row.thread_key,
        recipientE164: `+${row.external_sender_id.slice(0, -'@s.whatsapp.net'.length)}`,
      }
    })
  }

  async completeInbound(input: CompleteMessageProcessingDto): Promise<boolean> {
    if (input.replyText !== null) await this.inboundQueue.ensureReady()
    return db.transaction(async (trx) => {
      const claimed = await trx
        .from('messages')
        .where('id', input.messageId)
        .where('project_id', input.projectId)
        .where('conversation_id', input.conversationId)
        .where('direction', WhatsappMessageDirection.IN)
        .where('status', WhatsappMessageStatus.PROCESSING)
        .where('claim_token', input.claimToken)
        .forUpdate()
        .first()
      if (!claimed) return false
      const now = DateTime.utc()
      if (
        claimed.claimed_until === null ||
        new Date(claimed.claimed_until).getTime() <= Date.now()
      ) {
        await trx
          .from('messages')
          .where('id', input.messageId)
          .where('project_id', input.projectId)
          .where('status', WhatsappMessageStatus.PROCESSING)
          .where('claim_token', input.claimToken)
          .increment('attempt_count', 1)
          .update({
            status: WhatsappMessageStatus.PROCESSED,
            claim_token: null,
            claimed_until: null,
            updated_at: now.toSQL(),
          })
        return false
      }

      const changed = await trx
        .from('messages')
        .where('id', input.messageId)
        .where('project_id', input.projectId)
        .where('conversation_id', input.conversationId)
        .where('direction', WhatsappMessageDirection.IN)
        .where('status', WhatsappMessageStatus.PROCESSING)
        .where('claim_token', input.claimToken)
        .where('claimed_until', '>', now.toSQL())
        .update({
          status: WhatsappMessageStatus.PROCESSED,
          claim_token: null,
          claimed_until: null,
          updated_at: now.toSQL(),
        })
        .returning('id')
      if (changed.length !== 1) {
        throw new Error('Inbound claim changed before its atomic completion.')
      }
      if (input.replyText !== null) {
        const inserted = await trx
          .table('messages')
          .insert({
            project_id: input.projectId,
            conversation_id: input.conversationId,
            recipient_e164: input.recipientE164,
            direction: WhatsappMessageDirection.OUT,
            provider_message_id: null,
            dedup_key: input.confirmationFingerprint
              ? `confirmation:${input.confirmationFingerprint}`
              : randomUUID(),
            kind: 'TEXT',
            text: input.replyText,
            status: WhatsappMessageStatus.PENDING_SEND,
            attempt_count: 0,
          })
          .onConflict(['project_id', 'dedup_key'])
          .ignore()
          .returning('id')
        if (input.confirmationFingerprint === undefined && inserted.length !== 1)
          throw new Error('Outbound intent was not returned after insertion.')
        const messageId = inserted[0]?.id
        if (typeof messageId === 'string') {
          await this.inboundQueue.publishOutbound(trx, {
            projectId: input.projectId,
            messageId,
          })
        }
      }
      return true
    })
  }

  async findPresentedConfirmation(
    projectId: string,
    conversationId: string,
    providerMessageId: string
  ): Promise<PresentedToolConfirmation | null> {
    const row = await Message.query()
      .where('project_id', projectId)
      .where('conversation_id', conversationId)
      .where('direction', WhatsappMessageDirection.OUT)
      .where('provider_message_id', providerMessageId)
      .where('status', WhatsappMessageStatus.SENT)
      .whereLike('dedup_key', 'confirmation:%')
      .first()
    if (!row) return null
    const operationFingerprint = row.dedupKey.slice('confirmation:'.length)
    if (!/^[0-9a-f]{64}$/u.test(operationFingerprint)) return null
    return { operationFingerprint, presentedAt: row.updatedAt }
  }

  async createOutboundIntent(
    input: Readonly<{ projectId: string; recipientE164: string; text: string }>
  ): Promise<WhatsappMessageDto> {
    const dedupKey = randomUUID()
    const inserted = await db
      .table('messages')
      .insert({
        project_id: input.projectId,
        conversation_id: null,
        recipient_e164: input.recipientE164,
        direction: WhatsappMessageDirection.OUT,
        provider_message_id: null,
        dedup_key: dedupKey,
        kind: 'TEXT',
        text: input.text,
        status: WhatsappMessageStatus.PENDING_SEND,
        attempt_count: 0,
      })
      .returning('id')
    const id = inserted[0]?.id
    if (typeof id !== 'string') throw new Error('Outbound message intent was not persisted.')
    const message = await this.getOutboundMessage(input.projectId, id)
    if (!message) throw new Error('Persisted outbound message could not be resolved.')
    return message
  }

  async claimOutbound(
    projectId: string,
    messageId: string
  ): Promise<Readonly<{ claimToken: string }> | null> {
    const claimToken = randomUUID()
    const now = DateTime.utc()
    const claimed = await db
      .from('messages')
      .where('project_id', projectId)
      .where('id', messageId)
      .where('direction', WhatsappMessageDirection.OUT)
      .where('status', WhatsappMessageStatus.PENDING_SEND)
      .update({
        status: WhatsappMessageStatus.SENDING,
        claim_token: claimToken,
        claimed_until: now.plus({ seconds: 15 }).toSQL(),
        attempt_count: db.raw('attempt_count + 1'),
        updated_at: now.toSQL(),
      })
      .returning('id')
    return claimed.length === 1 ? { claimToken } : null
  }

  async withQueuedOutboundTransaction<T>(
    input: DeliverMessageDto,
    operation: (reservation: QueuedOutboundReservation) => Promise<T>
  ): Promise<T | null> {
    return db.transaction(async (trx) => {
      let active = true
      const row = await trx
        .query<{
          status: WhatsappMessageStatus
          claimed_until: Date | string | null
          recipient_e164: string | null
          text: string | null
          instance_name: string | null
          account_status: WhatsappAccountStatus | null
        }>()
        .from('messages as m')
        .leftJoin('conversations as c', function () {
          this.on('c.id', '=', 'm.conversation_id').andOn('c.project_id', '=', 'm.project_id')
        })
        .leftJoin('channel_identities as i', function () {
          this.on('i.id', '=', 'c.identity_id').andOn('i.project_id', '=', 'c.project_id')
        })
        .leftJoin('whatsapp_accounts as a', function () {
          this.on('a.id', '=', 'i.account_id').andOn('a.project_id', '=', 'm.project_id')
        })
        .where('m.project_id', input.projectId)
        .where('m.id', input.messageId)
        .where('m.direction', WhatsappMessageDirection.OUT)
        .whereNotNull('m.conversation_id')
        .select(
          'm.status',
          'm.claimed_until',
          'm.recipient_e164',
          'm.text',
          'a.instance_name',
          'a.status as account_status'
        )
        .forUpdate('m')
        .first()
      if (!row) return null

      const reservation: QueuedOutboundReservation = {
        status: row.status,
        leaseExpiresAt: row.claimed_until === null ? null : new Date(row.claimed_until).getTime(),
        accountStatus: row.account_status,
        instanceName: row.instance_name,
        recipientE164: row.recipient_e164,
        text: row.text,
        reserve: async () => {
          if (!active) throw new Error('Queued outbound reservation is no longer active.')
          if (row.status !== WhatsappMessageStatus.PENDING_SEND) return null
          const claimToken = randomUUID()
          const now = DateTime.utc()
          const claimed = await trx
            .from('messages')
            .where('project_id', input.projectId)
            .where('id', input.messageId)
            .where('direction', WhatsappMessageDirection.OUT)
            .whereNotNull('conversation_id')
            .where('status', WhatsappMessageStatus.PENDING_SEND)
            .update({
              status: WhatsappMessageStatus.SENDING,
              claim_token: claimToken,
              claimed_until: now.plus({ seconds: 120 }).toSQL(),
              attempt_count: db.raw('attempt_count + 1'),
              updated_at: now.toSQL(),
            })
            .returning('id')
          return claimed.length === 1 ? claimToken : null
        },
        markFailed: async () => {
          if (!active) throw new Error('Queued outbound reservation is no longer active.')
          if (
            row.status !== WhatsappMessageStatus.PENDING_SEND &&
            row.status !== WhatsappMessageStatus.SENDING
          ) {
            return
          }
          await trx
            .from('messages')
            .where('project_id', input.projectId)
            .where('id', input.messageId)
            .where('direction', WhatsappMessageDirection.OUT)
            .whereNotNull('conversation_id')
            .where('status', row.status)
            .update({
              status: WhatsappMessageStatus.FAILED,
              claim_token: null,
              claimed_until: null,
              updated_at: DateTime.utc().toSQL(),
            })
        },
      }
      try {
        return await operation(reservation)
      } finally {
        active = false
      }
    })
  }

  async completeQueuedOutbound(
    input: DeliverMessageDto,
    claimToken: string,
    status: WhatsappMessageStatus.SENT | WhatsappMessageStatus.FAILED,
    providerMessageId: string | null
  ): Promise<boolean> {
    if (status === WhatsappMessageStatus.SENT && !providerMessageId?.trim()) {
      throw new Error('Accepted outbound message requires a provider message ID.')
    }
    const changed = await db
      .from('messages')
      .where('project_id', input.projectId)
      .where('id', input.messageId)
      .where('direction', WhatsappMessageDirection.OUT)
      .whereNotNull('conversation_id')
      .where('status', WhatsappMessageStatus.SENDING)
      .where('claim_token', claimToken)
      .update({
        status,
        provider_message_id: status === WhatsappMessageStatus.SENT ? providerMessageId : null,
        claim_token: null,
        claimed_until: null,
        updated_at: DateTime.utc().toSQL(),
      })
      .returning('id')
    return changed.length === 1
  }

  async completeOutboundClaim(
    projectId: string,
    messageId: string,
    claimToken: string,
    status:
      WhatsappMessageStatus.SENT | WhatsappMessageStatus.FAILED | WhatsappMessageStatus.UNCERTAIN,
    providerMessageId: string | null
  ): Promise<WhatsappMessageDto | null> {
    const now = DateTime.utc()
    await db
      .from('messages')
      .where('project_id', projectId)
      .where('id', messageId)
      .where('direction', WhatsappMessageDirection.OUT)
      .whereNull('conversation_id')
      .where('status', WhatsappMessageStatus.SENDING)
      .where('claim_token', claimToken)
      .update({
        status,
        provider_message_id: providerMessageId,
        claim_token: null,
        claimed_until: null,
        updated_at: now.toSQL(),
      })
    return this.getOutboundMessage(projectId, messageId)
  }

  async getOutboundMessage(
    projectId: string,
    messageId: string
  ): Promise<WhatsappMessageDto | null> {
    const now = DateTime.utc().toSQL()
    await db
      .from('messages')
      .where('project_id', projectId)
      .where('id', messageId)
      .where('direction', WhatsappMessageDirection.OUT)
      .whereNull('conversation_id')
      .where('status', WhatsappMessageStatus.SENDING)
      .whereNotNull('claimed_until')
      .where('claimed_until', '<=', now)
      .update({
        status: WhatsappMessageStatus.UNCERTAIN,
        claim_token: null,
        claimed_until: null,
        updated_at: now,
      })
    const row = await Message.query()
      .where('project_id', projectId)
      .where('id', messageId)
      .where('direction', WhatsappMessageDirection.OUT)
      .first()
    if (!row) return null
    if (!row.recipientE164 || row.text === null)
      throw new Error('Outbound message is missing its recipient or text.')
    return {
      id: row.id,
      number: row.recipientE164,
      text: row.text,
      status: this.status(row.status),
    }
  }

  async acceptInbound(
    input: Readonly<{
      projectId: string
      accountId: string
      senderId: string
      providerMessageId: string
      text: string
      replyToProviderMessageId?: string
    }>
  ): Promise<void> {
    await this.inboundQueue.ensureReady()
    await db.transaction(async (trx) => {
      const account = await trx
        .query<{ id: string }>()
        .from('whatsapp_accounts')
        .select('id')
        .where('project_id', input.projectId)
        .where('id', input.accountId)
        .first()
      if (!account) throw new Error('WhatsApp account was not found in the trusted project scope.')

      const existing = await Message.query({ client: trx })
        .where('project_id', input.projectId)
        .where('dedup_key', input.providerMessageId)
        .first()
      if (existing) return

      const identity = await this.identities.findOrCreate(
        input.projectId,
        input.accountId,
        input.senderId,
        trx
      )
      const conversation = await this.conversations.findOrCreateOpen(input.projectId, identity, trx)
      const inserted = await trx
        .table('messages')
        .insert({
          project_id: input.projectId,
          conversation_id: conversation,
          recipient_e164: null,
          direction: WhatsappMessageDirection.IN,
          provider_message_id: input.providerMessageId,
          dedup_key: input.providerMessageId,
          kind: 'TEXT',
          text: input.text,
          status: WhatsappMessageStatus.RECEIVED,
          attempt_count: 0,
        })
        .onConflict(['project_id', 'dedup_key'])
        .ignore()
        .returning('id')
      if (inserted.length === 0) return

      const message = await Message.query({ client: trx })
        .where('project_id', input.projectId)
        .where('dedup_key', input.providerMessageId)
        .first()
      if (!message) throw new Error('Persisted inbound message could not be resolved.')
      await this.inboundQueue.publish(trx, {
        projectId: input.projectId,
        accountId: input.accountId,
        identityId: identity,
        conversationId: conversation,
        messageId: message.id,
        ...(input.replyToProviderMessageId
          ? { replyToProviderMessageId: input.replyToProviderMessageId }
          : {}),
      })
    })
  }

  async updateOutboundReceipt(
    projectId: string,
    providerMessageId: string,
    status: WhatsappMessageStatus.SENT | WhatsappMessageStatus.FAILED
  ): Promise<void> {
    await Message.query()
      .where('project_id', projectId)
      .where('provider_message_id', providerMessageId)
      .where('direction', WhatsappMessageDirection.OUT)
      .whereNull('conversation_id')
      .whereIn(
        'status',
        status === WhatsappMessageStatus.FAILED
          ? [
              WhatsappMessageStatus.PENDING_SEND,
              WhatsappMessageStatus.SENDING,
              WhatsappMessageStatus.UNCERTAIN,
              WhatsappMessageStatus.SENT,
            ]
          : [
              WhatsappMessageStatus.PENDING_SEND,
              WhatsappMessageStatus.SENDING,
              WhatsappMessageStatus.UNCERTAIN,
            ]
      )
      .update({ status, updated_at: DateTime.utc().toSQL() })
  }

  private status(value: string): WhatsappMessageStatus {
    switch (value) {
      case WhatsappMessageStatus.RECEIVED:
        return value
      case WhatsappMessageStatus.PROCESSING:
        return value
      case WhatsappMessageStatus.PROCESSED:
        return value
      case WhatsappMessageStatus.PENDING_SEND:
        return value
      case WhatsappMessageStatus.SENDING:
        return value
      case WhatsappMessageStatus.SENT:
        return value
      case WhatsappMessageStatus.FAILED:
        return value
      case WhatsappMessageStatus.UNCERTAIN:
        return value
      default:
        throw new Error('Unknown WhatsApp message status in database.')
    }
  }
}
