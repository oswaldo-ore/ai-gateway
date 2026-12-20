import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { GetWhatsappAccountAction } from '../../../src/modules/channels/application/actions/get_whatsapp_account.action.js'
import { WhatsappAccountStatus } from '../../../src/modules/channels/domain/enums/whatsapp_account_status.enum.js'
import { WhatsappAccountRepository } from '../../../src/modules/channels/infrastructure/repositories/whatsapp_account.repository.js'
import { GetWhatsappMessageAction } from '../../../src/modules/messaging/application/actions/get_whatsapp_message.action.js'
import { GetWhatsappMessageDto } from '../../../src/modules/messaging/application/dtos/get_whatsapp_message.dto.js'
import { MessageRepository } from '../../../src/modules/messaging/infrastructure/repositories/message.repository.js'
import { WhatsappMessageStatus } from '../../../src/modules/messaging/application/enums/whatsapp_message_status.enum.js'
import { ChannelIdentityRepository } from '../../../src/modules/messaging/infrastructure/repositories/channel_identity.repository.js'
import { ConversationRepository } from '../../../src/modules/messaging/infrastructure/repositories/conversation.repository.js'
import { WhatsappInboundQueue } from '../../../src/modules/messaging/infrastructure/queues/whatsapp_inbound.queue.js'

test('retrieves a project-scoped local message through the validated account', async ({
  assert,
}) => {
  const projectId = randomUUID()
  const accountId = randomUUID()
  const messageId = randomUUID()
  const input = await GetWhatsappMessageDto.from({ accountId, messageId })
  const expected = {
    id: messageId,
    number: '+15551234567',
    text: 'synthetic text',
    status: WhatsappMessageStatus.SENT,
  }
  const repository = new (class extends MessageRepository {
    constructor() {
      super(
        new ChannelIdentityRepository(),
        new ConversationRepository(),
        new WhatsappInboundQueue()
      )
    }
    override async getOutboundMessage(tenant: string, id: string) {
      assert.equal(tenant, projectId)
      assert.equal(id, messageId)
      return expected
    }
  })()
  const getAccount = new (class extends GetWhatsappAccountAction {
    override async execute() {
      return {
        id: accountId,
        status: WhatsappAccountStatus.CONNECTED,
        phoneE164: null,
        instanceName: 'stored-instance',
      }
    }
  })(new WhatsappAccountRepository())
  assert.deepEqual(
    await new GetWhatsappMessageAction(repository, getAccount).execute(input, projectId),
    expected
  )
})
