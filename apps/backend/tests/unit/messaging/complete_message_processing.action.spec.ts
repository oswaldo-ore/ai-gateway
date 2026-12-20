import { test } from '@japa/runner'
import { ValidationError } from '@vinejs/vine'
import { CompleteMessageProcessingAction } from '../../../src/modules/messaging/application/actions/complete_message_processing.action.js'
import { CompleteMessageProcessingDto } from '../../../src/modules/messaging/application/dtos/complete_message_processing.dto.js'
import { MessageRepository } from '../../../src/modules/messaging/infrastructure/repositories/message.repository.js'
import { ChannelIdentityRepository } from '../../../src/modules/messaging/infrastructure/repositories/channel_identity.repository.js'
import { ConversationRepository } from '../../../src/modules/messaging/infrastructure/repositories/conversation.repository.js'
import { WhatsappInboundQueue } from '../../../src/modules/messaging/infrastructure/queues/whatsapp_inbound.queue.js'

test('validates and delegates atomic inbound completion', async ({ assert }) => {
  const input = await CompleteMessageProcessingDto.from({
    projectId: '11111111-1111-4111-8111-111111111111',
    messageId: '22222222-2222-4222-8222-222222222222',
    conversationId: '33333333-3333-4333-8333-333333333333',
    claimToken: '44444444-4444-4444-8444-444444444444',
    replyText: 'Synthetic response',
    recipientE164: '+15551234567',
    confirmationFingerprint: 'a'.repeat(64),
  })
  let received: CompleteMessageProcessingDto | undefined
  const repository = new (class extends MessageRepository {
    constructor() {
      super(
        new ChannelIdentityRepository(),
        new ConversationRepository(),
        new WhatsappInboundQueue()
      )
    }

    override async completeInbound(value: CompleteMessageProcessingDto) {
      received = value
      return true
    }
  })()
  const action = new CompleteMessageProcessingAction(repository)

  assert.isTrue(await action.execute(input))
  assert.equal(received, input)
})

test('propagates a failed atomic completion and validates required scope', async ({ assert }) => {
  const input = await CompleteMessageProcessingDto.from({
    projectId: '11111111-1111-4111-8111-111111111111',
    messageId: '22222222-2222-4222-8222-222222222222',
    conversationId: '33333333-3333-4333-8333-333333333333',
    claimToken: '44444444-4444-4444-8444-444444444444',
    replyText: null,
    recipientE164: null,
  })
  const repository = new (class extends MessageRepository {
    constructor() {
      super(
        new ChannelIdentityRepository(),
        new ConversationRepository(),
        new WhatsappInboundQueue()
      )
    }

    override async completeInbound() {
      return false
    }
  })()
  const action = new CompleteMessageProcessingAction(repository)
  assert.isFalse(await action.execute(input))
  await assert.rejects(
    () =>
      CompleteMessageProcessingDto.from({
        projectId: 'invalid',
        messageId: input.messageId,
        conversationId: input.conversationId,
        claimToken: input.claimToken,
        replyText: null,
        recipientE164: null,
      }),
    ValidationError
  )
  const scope = {
    projectId: input.projectId,
    messageId: input.messageId,
    conversationId: input.conversationId,
    claimToken: input.claimToken,
    recipientE164: null,
  }
  await assert.rejects(
    () =>
      CompleteMessageProcessingDto.from({
        ...scope,
        claimToken: 'fixture-token',
        replyText: null,
      }),
    ValidationError
  )
  const confirmationWithoutReply = await CompleteMessageProcessingDto.from({
    ...scope,
    replyText: null,
    confirmationFingerprint: 'a'.repeat(64),
  })
  await assert.rejects(
    () => action.execute(confirmationWithoutReply),
    /Confirmation fingerprint requires a reply/u
  )
  const replyWithoutRecipient = await CompleteMessageProcessingDto.from({
    ...scope,
    replyText: 'Synthetic response',
  })
  await assert.rejects(
    () => action.execute(replyWithoutRecipient),
    /missing its verified E\.164 value/u
  )
})
