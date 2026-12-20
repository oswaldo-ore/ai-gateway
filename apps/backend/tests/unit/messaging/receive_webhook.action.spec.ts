import { randomUUID } from 'node:crypto'
import { test } from '@japa/runner'
import { ReceiveWebhookAction } from '../../../src/modules/messaging/application/actions/receive_webhook.action.js'
import { ReceiveWebhookDto } from '../../../src/modules/messaging/application/dtos/receive_webhook.dto.js'
import { EvolutionWebhookOutcome } from '../../../src/modules/messaging/application/enums/evolution_webhook_outcome.enum.js'
import { ResolveWhatsappAccountAction } from '../../../src/modules/channels/application/actions/resolve_whatsapp_account.action.js'
import { UpdateWhatsappConnectionAction } from '../../../src/modules/channels/application/actions/update_whatsapp_connection.action.js'
import { ResolveWhatsappAccountDto } from '../../../src/modules/channels/application/dtos/resolve_whatsapp_account.dto.js'
import { UpdateWhatsappConnectionDto } from '../../../src/modules/channels/application/dtos/update_whatsapp_connection.dto.js'
import { WhatsappAccountRepository } from '../../../src/modules/channels/infrastructure/repositories/whatsapp_account.repository.js'
import { WhatsappAccountStatus } from '../../../src/modules/channels/domain/enums/whatsapp_account_status.enum.js'
import { ReceiveWhatsappMessageAction } from '../../../src/modules/messaging/application/actions/receive_whatsapp_message.action.js'
import { ReceiveWhatsappMessageDto } from '../../../src/modules/messaging/application/dtos/receive_whatsapp_message.dto.js'
import { UpdateWhatsappMessageStatusAction } from '../../../src/modules/messaging/application/actions/update_whatsapp_message_status.action.js'
import { UpdateWhatsappMessageStatusDto } from '../../../src/modules/messaging/application/dtos/update_whatsapp_message_status.dto.js'
import { MessageRepository } from '../../../src/modules/messaging/infrastructure/repositories/message.repository.js'
import { ChannelIdentityRepository } from '../../../src/modules/messaging/infrastructure/repositories/channel_identity.repository.js'
import { ConversationRepository } from '../../../src/modules/messaging/infrastructure/repositories/conversation.repository.js'
import { WhatsappInboundQueue } from '../../../src/modules/messaging/infrastructure/queues/whatsapp_inbound.queue.js'

const projectId = randomUUID()
const accountId = randomUUID()

function createAction(binding: boolean, onConnection: (status: WhatsappAccountStatus) => void) {
  const accountRepository = new (class extends WhatsappAccountRepository {
    override async findBindingByInstance() {
      return binding ? { projectId, accountId } : null
    }
    override async updateConnection(
      _projectId: string,
      _accountId: string,
      status: WhatsappAccountStatus
    ) {
      onConnection(status)
    }
  })()
  const messages = new (class extends MessageRepository {
    constructor() {
      super(
        new ChannelIdentityRepository(),
        new ConversationRepository(),
        new WhatsappInboundQueue()
      )
    }
    override async acceptInbound() {}
    override async updateOutboundReceipt() {}
  })()
  return new ReceiveWebhookAction(
    new ResolveWhatsappAccountAction(accountRepository),
    new UpdateWhatsappConnectionAction(accountRepository),
    new ReceiveWhatsappMessageAction(messages),
    new UpdateWhatsappMessageStatusAction(messages)
  )
}

test('resolves instance binding and maps connection update to the trusted account', async ({
  assert,
}) => {
  let receivedStatus: WhatsappAccountStatus | null = null
  const action = createAction(true, (status) => (receivedStatus = status))
  const dto = await ReceiveWebhookDto.from({
    event: 'connection.update',
    instance: 'fixture-instance',
    data: { state: 'open', wuid: '15550100100@s.whatsapp.net' },
  })
  assert.equal(await action.execute(dto), EvolutionWebhookOutcome.ACCEPTED)
  assert.equal(receivedStatus, WhatsappAccountStatus.CONNECTED)
})

test('safely ignores unbound instances and unknown event names', async ({ assert }) => {
  const action = createAction(false, () => assert.fail('unbound account must not update'))
  const unbound = await ReceiveWebhookDto.from({
    event: 'unknown.event',
    instance: 'unknown-instance',
    data: {},
  })
  assert.equal(await action.execute(unbound), EvolutionWebhookOutcome.IGNORED)

  const boundAction = createAction(true, () => assert.fail('unknown event must not update'))
  const unknown = await ReceiveWebhookDto.from({
    event: 'unknown.event',
    instance: 'fixture-instance',
    data: {},
  })
  assert.equal(await boundAction.execute(unknown), EvolutionWebhookOutcome.IGNORED)
})

test('validates a supported connection state through its DTO factory', async ({ assert }) => {
  await assert.rejects(() =>
    UpdateWhatsappConnectionDto.from({
      projectId,
      accountId,
      state: 'unexpected',
    })
  )
  await assert.rejects(() => ResolveWhatsappAccountDto.from({ instanceName: '' }))
  await assert.rejects(() =>
    ReceiveWhatsappMessageDto.from({
      projectId,
      accountId,
      fromMe: 'false',
    })
  )
  await assert.rejects(() =>
    UpdateWhatsappMessageStatusDto.from({
      projectId,
      fromMe: false,
      status: 'READ',
    })
  )
})
