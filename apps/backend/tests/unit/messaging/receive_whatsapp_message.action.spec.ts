import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { ReceiveWhatsappMessageAction } from '../../../src/modules/messaging/application/actions/receive_whatsapp_message.action.js'
import { ReceiveWhatsappMessageDto } from '../../../src/modules/messaging/application/dtos/receive_whatsapp_message.dto.js'
import { MessageRepository } from '../../../src/modules/messaging/infrastructure/repositories/message.repository.js'
import { ChannelIdentityRepository } from '../../../src/modules/messaging/infrastructure/repositories/channel_identity.repository.js'
import { ConversationRepository } from '../../../src/modules/messaging/infrastructure/repositories/conversation.repository.js'
import { WhatsappInboundQueue } from '../../../src/modules/messaging/infrastructure/queues/whatsapp_inbound.queue.js'

function fakeRepository(
  onAccept: (input: Parameters<MessageRepository['acceptInbound']>[0]) => void
) {
  return new (class extends MessageRepository {
    constructor() {
      super(
        new ChannelIdentityRepository(),
        new ConversationRepository(),
        new WhatsappInboundQueue()
      )
    }
    override async acceptInbound(input: Parameters<MessageRepository['acceptInbound']>[0]) {
      onAccept(input)
    }
  })()
}

test('accepts private text and prefers verified phone alternate for a private LID', async ({
  assert,
}) => {
  const projectId = randomUUID()
  const accountId = randomUUID()
  const dto = await ReceiveWhatsappMessageDto.from({
    projectId,
    accountId,
    fromMe: false,
    providerMessageId: 'provider-message-1',
    remoteJid: '12345@lid',
    remoteJidAlt: '15550100100@s.whatsapp.net',
    text: 'fixture text',
  })
  let accepted: Parameters<MessageRepository['acceptInbound']>[0] | undefined
  const action = new ReceiveWhatsappMessageAction(fakeRepository((input) => (accepted = input)))

  assert.isTrue(await action.execute(dto))
  assert.deepEqual(accepted, {
    projectId,
    accountId,
    senderId: '15550100100@s.whatsapp.net',
    providerMessageId: 'provider-message-1',
    text: 'fixture text',
  })
})

test('ignores self-sent and group messages without persistence', async ({ assert }) => {
  let calls = 0
  const action = new ReceiveWhatsappMessageAction(fakeRepository(() => calls++))
  const base = {
    projectId: randomUUID(),
    accountId: randomUUID(),
    providerMessageId: 'provider-message-1',
    remoteJid: '15550100100@s.whatsapp.net',
    text: 'fixture',
  }

  assert.isFalse(
    await action.execute(await ReceiveWhatsappMessageDto.from({ ...base, fromMe: true }))
  )
  assert.isFalse(
    await action.execute(
      await ReceiveWhatsappMessageDto.from({
        ...base,
        fromMe: false,
        remoteJid: '123456@g.us',
      })
    )
  )
  assert.equal(calls, 0)
})

test('validates the boolean self-send marker at DTO ingress', async ({ assert }) => {
  await assert.rejects(() =>
    ReceiveWhatsappMessageDto.from({
      projectId: randomUUID(),
      accountId: randomUUID(),
      fromMe: 'false',
    })
  )
})
