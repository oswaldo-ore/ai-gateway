import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { ValidationError } from '@vinejs/vine'
import { GetWhatsappAccountAction } from '../../../src/modules/channels/application/actions/get_whatsapp_account.action.js'
import { GetWhatsappAccountDto } from '../../../src/modules/channels/application/dtos/get_whatsapp_account.dto.js'
import { WhatsappConnectionOutcome } from '../../../src/modules/channels/application/enums/whatsapp_connection_outcome.enum.js'
import { WhatsappAccountStatus } from '../../../src/modules/channels/domain/enums/whatsapp_account_status.enum.js'
import { WhatsappProvisionOutcome } from '../../../src/modules/channels/application/enums/whatsapp_provision_outcome.enum.js'
import { WhatsappAccountRepository } from '../../../src/modules/channels/infrastructure/repositories/whatsapp_account.repository.js'
import { WhatsappProviderContract } from '../../../src/modules/channels/application/contracts/whatsapp_provider.contract.js'
import { WhatsappSendOutcome } from '../../../src/modules/channels/application/enums/whatsapp_send_outcome.enum.js'
import { SendWhatsappMessageAction } from '../../../src/modules/messaging/application/actions/send_message.action.js'
import { SendWhatsappMessageDto } from '../../../src/modules/messaging/application/dtos/send_message.dto.js'
import type { WhatsappMessageDto } from '../../../src/modules/messaging/application/dtos/whatsapp_message.dto.js'
import { WhatsappMessageStatus } from '../../../src/modules/messaging/application/enums/whatsapp_message_status.enum.js'
import { MessageRepository } from '../../../src/modules/messaging/infrastructure/repositories/message.repository.js'
import { ChannelIdentityRepository } from '../../../src/modules/messaging/infrastructure/repositories/channel_identity.repository.js'
import { ConversationRepository } from '../../../src/modules/messaging/infrastructure/repositories/conversation.repository.js'
import { WhatsappInboundQueue } from '../../../src/modules/messaging/infrastructure/queues/whatsapp_inbound.queue.js'

test('persists, claims once, sends using the stored account, and returns no provider identifier', async ({
  assert,
}) => {
  const projectId = randomUUID()
  const accountId = randomUUID()
  const messageId = randomUUID()
  const input = await SendWhatsappMessageDto.from({
    accountId,
    number: '15551234567',
    text: ' Preserve this body\n',
  })
  const message: WhatsappMessageDto = {
    id: messageId,
    number: '+15551234567',
    text: ' Preserve this body\n',
    status: WhatsappMessageStatus.SENT,
  }
  let storedText = ''
  let providerArgs: Readonly<{ instance: string; number: string; text: string }> | undefined
  const repository = new (class extends MessageRepository {
    constructor() {
      super(
        new ChannelIdentityRepository(),
        new ConversationRepository(),
        new WhatsappInboundQueue()
      )
    }
    override async createOutboundIntent(
      value: Readonly<{ projectId: string; recipientE164: string; text: string }>
    ) {
      storedText = value.text
      return { ...message, status: WhatsappMessageStatus.PENDING_SEND }
    }
    override async claimOutbound() {
      return { claimToken: 'claim-fixture' }
    }
    override async completeOutboundClaim() {
      return message
    }
  })()
  const getAccount = new (class extends GetWhatsappAccountAction {
    override async execute(dto: GetWhatsappAccountDto, tenantId: string) {
      assert.equal(dto.accountId, accountId)
      assert.equal(tenantId, projectId)
      return {
        id: accountId,
        status: WhatsappAccountStatus.CONNECTED,
        phoneE164: null,
        instanceName: 'stored-instance',
      }
    }
  })(new WhatsappAccountRepository())
  const provider = new (class extends WhatsappProviderContract {
    isConfigured() {
      return true
    }
    async provision() {
      return { kind: WhatsappProvisionOutcome.CREATED as const }
    }
    async requestQr() {
      return { outcome: WhatsappConnectionOutcome.ALREADY_OPEN }
    }
    async disconnect() {
      return { outcome: WhatsappConnectionOutcome.SUCCESS }
    }
    async reconnect() {
      return { outcome: WhatsappConnectionOutcome.ALREADY_OPEN }
    }
    async sendText(instance: string, number: string, text: string) {
      providerArgs = { instance, number, text }
      return { outcome: WhatsappSendOutcome.SENT as const, providerMessageId: 'provider-secret-id' }
    }
  })()

  const result = await new SendWhatsappMessageAction(repository, getAccount, provider).execute(
    input,
    projectId
  )
  assert.equal(result.outcome, WhatsappSendOutcome.SENT)
  assert.equal(storedText, input.text)
  assert.deepEqual(providerArgs, {
    instance: 'stored-instance',
    number: '15551234567',
    text: input.text,
  })
  assert.notInclude(JSON.stringify(result), 'provider-secret-id')
})

test('normalizes the E.164 prefix and rejects invalid recipients and blank text', async ({
  assert,
}) => {
  const normalized = await SendWhatsappMessageDto.from({ number: '+15551234567', text: 'ok' })
  assert.equal(normalized.number, '+15551234567')
  await assert.rejects(
    () => SendWhatsappMessageDto.from({ number: '555', text: 'ok' }),
    ValidationError
  )
  await assert.rejects(
    () => SendWhatsappMessageDto.from({ number: '15551234567', text: ' \n ' }),
    ValidationError
  )
})
