import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { UpdateWhatsappMessageStatusAction } from '../../../src/modules/messaging/application/actions/update_whatsapp_message_status.action.js'
import { UpdateWhatsappMessageStatusDto } from '../../../src/modules/messaging/application/dtos/update_whatsapp_message_status.dto.js'
import { MessageRepository } from '../../../src/modules/messaging/infrastructure/repositories/message.repository.js'
import { ChannelIdentityRepository } from '../../../src/modules/messaging/infrastructure/repositories/channel_identity.repository.js'
import { ConversationRepository } from '../../../src/modules/messaging/infrastructure/repositories/conversation.repository.js'
import { WhatsappInboundQueue } from '../../../src/modules/messaging/infrastructure/queues/whatsapp_inbound.queue.js'
import { WhatsappMessageStatus } from '../../../src/modules/messaging/application/enums/whatsapp_message_status.enum.js'
import { EvolutionReceiptStatus } from '../../../src/modules/messaging/application/enums/evolution_receipt_status.enum.js'

function fakeRepository(
  onUpdate: (
    projectId: string,
    providerMessageId: string,
    status: WhatsappMessageStatus.SENT | WhatsappMessageStatus.FAILED
  ) => void
) {
  return new (class extends MessageRepository {
    constructor() {
      super(
        new ChannelIdentityRepository(),
        new ConversationRepository(),
        new WhatsappInboundQueue()
      )
    }
    override async updateOutboundReceipt(
      projectId: string,
      providerMessageId: string,
      status: WhatsappMessageStatus.SENT | WhatsappMessageStatus.FAILED
    ) {
      onUpdate(projectId, providerMessageId, status)
    }
  })()
}

test('maps outbound provider errors to FAILED', async ({ assert }) => {
  const projectId = randomUUID()
  const dto = await UpdateWhatsappMessageStatusDto.from({
    projectId,
    fromMe: true,
    providerMessageId: 'provider-id',
    status: 'ERROR',
  })
  let result: unknown
  const action = new UpdateWhatsappMessageStatusAction(fakeRepository((...args) => (result = args)))
  assert.isTrue(await action.execute(dto))
  assert.deepEqual(result, [projectId, 'provider-id', WhatsappMessageStatus.FAILED])
})

test('maps successful outbound delivery receipts to SENT', async ({ assert }) => {
  const projectId = randomUUID()
  const dto = await UpdateWhatsappMessageStatusDto.from({
    projectId,
    fromMe: true,
    providerMessageId: 'provider-id',
    status: 'DELIVERY_ACK',
  })
  let receivedStatus: WhatsappMessageStatus.SENT | WhatsappMessageStatus.FAILED | null = null
  const action = new UpdateWhatsappMessageStatusAction(
    fakeRepository((_projectId, _providerMessageId, status) => (receivedStatus = status))
  )
  assert.isTrue(await action.execute(dto))
  assert.equal(receivedStatus, WhatsappMessageStatus.SENT)
})

test('ignores non-outbound receipts and unrecognized statuses', async ({ assert }) => {
  let calls = 0
  const action = new UpdateWhatsappMessageStatusAction(fakeRepository(() => calls++))
  const base = { projectId: randomUUID(), providerMessageId: 'provider-id', status: 'READ' }
  assert.isFalse(
    await action.execute(await UpdateWhatsappMessageStatusDto.from({ ...base, fromMe: false }))
  )
  assert.isFalse(
    await action.execute(
      await UpdateWhatsappMessageStatusDto.from({ ...base, fromMe: true, status: 'OTHER' })
    )
  )
  assert.equal(calls, 0)
})

test('ignores PLAYED receipts for outbound text messages', async ({ assert }) => {
  let calls = 0
  const action = new UpdateWhatsappMessageStatusAction(fakeRepository(() => calls++))
  const dto = await UpdateWhatsappMessageStatusDto.from({
    projectId: randomUUID(),
    providerMessageId: 'provider-id',
    fromMe: true,
    status: EvolutionReceiptStatus.PLAYED,
  })

  assert.isFalse(await action.execute(dto))
  assert.equal(calls, 0)
})

test('validates strict fromMe boolean at DTO ingress', async ({ assert }) => {
  await assert.rejects(() =>
    UpdateWhatsappMessageStatusDto.from({
      projectId: randomUUID(),
      fromMe: 1,
      providerMessageId: 'provider-id',
      status: 'READ',
    })
  )
})
