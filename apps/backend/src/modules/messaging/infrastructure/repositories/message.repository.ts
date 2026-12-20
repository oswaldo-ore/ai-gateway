import { inject } from '@adonisjs/core'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import { randomUUID } from 'node:crypto'
import { WhatsappMessageDirection } from '../../application/enums/whatsapp_message_direction.enum.js'
import { WhatsappMessageStatus } from '../../application/enums/whatsapp_message_status.enum.js'
import type { WhatsappMessageDto } from '../../application/dtos/whatsapp_message.dto.js'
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
