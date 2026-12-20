import { test } from '@japa/runner'
import { ValidationError } from '@vinejs/vine'
import { WhatsappProviderContract, WhatsappSendOutcome } from '../../../src/modules/channels/api.js'
import { WhatsappAccountStatus } from '../../../src/modules/channels/domain/enums/whatsapp_account_status.enum.js'
import type {
  ProviderResult,
  WhatsappOperationResult,
  WhatsappQrResult,
  WhatsappTextSendResult,
} from '../../../src/modules/channels/application/contracts/whatsapp_provider.contract.js'
import { DeliverMessageAction } from '../../../src/modules/messaging/application/actions/deliver_message.action.js'
import { DeliverMessageDto } from '../../../src/modules/messaging/application/dtos/deliver_message.dto.js'
import { WhatsappMessageStatus } from '../../../src/modules/messaging/application/enums/whatsapp_message_status.enum.js'
import { MessageRepository } from '../../../src/modules/messaging/infrastructure/repositories/message.repository.js'
import { ChannelIdentityRepository } from '../../../src/modules/messaging/infrastructure/repositories/channel_identity.repository.js'
import { ConversationRepository } from '../../../src/modules/messaging/infrastructure/repositories/conversation.repository.js'
import { WhatsappInboundQueue } from '../../../src/modules/messaging/infrastructure/queues/whatsapp_inbound.queue.js'
import type { QueuedOutboundReservation } from '../../../src/modules/messaging/application/types/queued_outbound_reservation.type.js'

class FixtureProvider extends WhatsappProviderContract {
  result: WhatsappTextSendResult = {
    outcome: WhatsappSendOutcome.SENT,
    providerMessageId: 'provider-accepted',
  }
  thrown: Error | null = null
  calls: Readonly<{ instanceName: string; number: string; text: string }>[] = []
  transactionIsOpen: (() => boolean) | null = null

  isConfigured(): boolean {
    return true
  }

  async provision(): Promise<ProviderResult> {
    throw new Error('Unexpected provisioning')
  }

  async requestQr(): Promise<WhatsappQrResult> {
    throw new Error('Unexpected QR request')
  }

  async disconnect(): Promise<WhatsappOperationResult> {
    throw new Error('Unexpected disconnect')
  }

  async reconnect(): Promise<WhatsappQrResult> {
    throw new Error('Unexpected reconnect')
  }

  async sendText(
    instanceName: string,
    number: string,
    text: string
  ): Promise<WhatsappTextSendResult> {
    if (this.transactionIsOpen?.()) {
      throw new Error('Synthetic provider invoked before the reservation transaction committed.')
    }
    this.calls.push({ instanceName, number, text })
    if (this.thrown) throw this.thrown
    return this.result
  }
}

class FixtureReservation implements QueuedOutboundReservation {
  reserveCalls = 0
  markFailedCalls = 0
  reserveReturnsNull = false

  constructor(
    readonly status = WhatsappMessageStatus.PENDING_SEND,
    readonly leaseExpiresAt: number | null = null,
    readonly accountStatus: WhatsappAccountStatus | null = WhatsappAccountStatus.CONNECTED,
    readonly instanceName: string | null = 'fixture-instance',
    readonly recipientE164: string | null = '+15551234567',
    readonly text: string | null = 'synthetic reply'
  ) {}

  async reserve(): Promise<string | null> {
    this.reserveCalls += 1
    return this.reserveReturnsNull ? null : 'attempt'
  }

  async markFailed(): Promise<void> {
    this.markFailedCalls += 1
  }
}

class FixtureMessages extends MessageRepository {
  reservation: FixtureReservation | null = new FixtureReservation()
  transactionOpen = false
  commitFailure: Error | null = null
  completed: Readonly<{
    status: WhatsappMessageStatus.SENT | WhatsappMessageStatus.FAILED
    providerMessageId: string | null
  }>[] = []

  constructor() {
    super(new ChannelIdentityRepository(), new ConversationRepository(), new WhatsappInboundQueue())
  }

  override async withQueuedOutboundTransaction<T>(
    _input: DeliverMessageDto,
    operation: (reservation: QueuedOutboundReservation) => Promise<T>
  ): Promise<T | null> {
    if (!this.reservation) return null
    this.transactionOpen = true
    try {
      const result = await operation(this.reservation)
      if (this.commitFailure) throw this.commitFailure
      return result
    } finally {
      this.transactionOpen = false
    }
  }

  override async completeQueuedOutbound(
    _input: DeliverMessageDto,
    _claimToken: string,
    status: WhatsappMessageStatus.SENT | WhatsappMessageStatus.FAILED,
    providerMessageId: string | null
  ) {
    if (this.transactionOpen)
      throw new Error('Provider completion ran inside the reservation transaction.')
    this.completed.push({ status, providerMessageId })
    return true
  }
}

test('reserves inside the transaction and sends only after commit with trusted queued content', async ({
  assert,
}) => {
  const input = await DeliverMessageDto.from({
    projectId: '11111111-1111-4111-8111-111111111111',
    messageId: '22222222-2222-4222-8222-222222222222',
  })
  const messages = new FixtureMessages()
  const provider = new FixtureProvider()
  provider.transactionIsOpen = () => messages.transactionOpen
  const action = new DeliverMessageAction(messages, provider)

  await action.execute(input)

  assert.deepEqual(provider.calls, [
    {
      instanceName: 'fixture-instance',
      number: '15551234567',
      text: 'synthetic reply',
    },
  ])
  assert.deepEqual(messages.completed, [
    { status: WhatsappMessageStatus.SENT, providerMessageId: 'provider-accepted' },
  ])
  assert.equal(messages.reservation?.reserveCalls, 1)
  assert.equal(messages.reservation?.markFailedCalls, 0)
})

test('marks provider failures, uncertainty, empty acceptance IDs, and thrown calls FAILED without retry', async ({
  assert,
}) => {
  const input = await DeliverMessageDto.from({
    projectId: '11111111-1111-4111-8111-111111111111',
    messageId: '22222222-2222-4222-8222-222222222222',
  })
  for (const provider of [
    Object.assign(new FixtureProvider(), {
      result: { outcome: WhatsappSendOutcome.FAILED } as const,
    }),
    Object.assign(new FixtureProvider(), {
      result: { outcome: WhatsappSendOutcome.UNCERTAIN } as const,
    }),
    Object.assign(new FixtureProvider(), {
      result: { outcome: WhatsappSendOutcome.SENT, providerMessageId: '  ' } as const,
    }),
    Object.assign(new FixtureProvider(), { thrown: new Error('synthetic provider failure') }),
  ]) {
    const messages = new FixtureMessages()
    await new DeliverMessageAction(messages, provider).execute(input)
    assert.deepEqual(messages.completed, [
      { status: WhatsappMessageStatus.FAILED, providerMessageId: null },
    ])
    assert.equal(provider.calls.length, 1)
  }

  const unclaimedMessages = new FixtureMessages()
  unclaimedMessages.reservation = null
  const unclaimedProvider = new FixtureProvider()
  await new DeliverMessageAction(unclaimedMessages, unclaimedProvider).execute(input)
  assert.isEmpty(unclaimedProvider.calls)
  assert.isEmpty(unclaimedMessages.completed)
  await assert.rejects(
    () => DeliverMessageDto.from({ projectId: 'invalid', messageId: input.messageId }),
    ValidationError
  )
})

test('leaves active and terminal rows untouched, and fails stale or ineligible rows without reserving', async ({
  assert,
}) => {
  const input = await DeliverMessageDto.from({
    projectId: '11111111-1111-4111-8111-111111111111',
    messageId: '22222222-2222-4222-8222-222222222222',
  })
  const active = new FixtureMessages()
  active.reservation = new FixtureReservation(WhatsappMessageStatus.SENDING, Date.now() + 60_000)
  const activeProvider = new FixtureProvider()
  await new DeliverMessageAction(active, activeProvider).execute(input)
  assert.isEmpty(activeProvider.calls)
  assert.equal(active.reservation.markFailedCalls, 0)

  const expired = new FixtureMessages()
  expired.reservation = new FixtureReservation(WhatsappMessageStatus.SENDING, Date.now() - 1)
  const expiredProvider = new FixtureProvider()
  await new DeliverMessageAction(expired, expiredProvider).execute(input)
  assert.isEmpty(expiredProvider.calls)
  assert.equal(expired.reservation.markFailedCalls, 1)
  assert.equal(expired.reservation.reserveCalls, 0)

  const terminal = new FixtureMessages()
  terminal.reservation = new FixtureReservation(WhatsappMessageStatus.SENT)
  const terminalProvider = new FixtureProvider()
  await new DeliverMessageAction(terminal, terminalProvider).execute(input)
  assert.isEmpty(terminalProvider.calls)
  assert.equal(terminal.reservation.markFailedCalls, 0)

  const ineligible = [
    new FixtureReservation(
      WhatsappMessageStatus.PENDING_SEND,
      null,
      WhatsappAccountStatus.DISCONNECTED
    ),
    new FixtureReservation(
      WhatsappMessageStatus.PENDING_SEND,
      null,
      WhatsappAccountStatus.CONNECTED,
      ''
    ),
    new FixtureReservation(
      WhatsappMessageStatus.PENDING_SEND,
      null,
      WhatsappAccountStatus.CONNECTED,
      'fixture-instance',
      '+0123'
    ),
    new FixtureReservation(
      WhatsappMessageStatus.PENDING_SEND,
      null,
      WhatsappAccountStatus.CONNECTED,
      'fixture-instance',
      '+15551234567',
      ''
    ),
  ]
  for (const reservation of ineligible) {
    const messages = new FixtureMessages()
    messages.reservation = reservation
    const provider = new FixtureProvider()
    await new DeliverMessageAction(messages, provider).execute(input)
    assert.isEmpty(provider.calls)
    assert.equal(reservation.markFailedCalls, 1)
    assert.equal(reservation.reserveCalls, 0)
  }
})

test('does not send when reservation fails or its transaction fails to commit', async ({
  assert,
}) => {
  const input = await DeliverMessageDto.from({
    projectId: '11111111-1111-4111-8111-111111111111',
    messageId: '22222222-2222-4222-8222-222222222222',
  })
  const lostReservation = new FixtureMessages()
  lostReservation.reservation!.reserveReturnsNull = true
  const lostProvider = new FixtureProvider()
  await new DeliverMessageAction(lostReservation, lostProvider).execute(input)
  assert.isEmpty(lostProvider.calls)

  const failedTransaction = new FixtureMessages()
  const failure = new Error('Synthetic reservation transaction commit failure')
  failedTransaction.commitFailure = failure
  const failedProvider = new FixtureProvider()
  await assert.rejects(
    () => new DeliverMessageAction(failedTransaction, failedProvider).execute(input),
    failure.message
  )
  assert.isEmpty(failedProvider.calls)
  assert.isEmpty(failedTransaction.completed)
})
