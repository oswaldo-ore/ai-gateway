import { inject } from '@adonisjs/core'
import {
  WhatsappAccountStatus,
  WhatsappProviderContract,
  WhatsappSendOutcome,
} from '../../../channels/api.js'
import { WhatsappMessageStatus } from '../enums/whatsapp_message_status.enum.js'
import type { DeliverMessageDto } from '../dtos/deliver_message.dto.js'
import type { QueuedOutboundReservation } from '../types/queued_outbound_reservation.type.js'
import { MessageRepository } from '../../infrastructure/repositories/message.repository.js'

@inject()
export class DeliverMessageAction {
  constructor(
    private readonly messages: MessageRepository,
    private readonly provider: WhatsappProviderContract
  ) {}

  async execute(input: DeliverMessageDto): Promise<void> {
    const delivery = await this.messages.withQueuedOutboundTransaction(input, (reservation) =>
      this.prepareDelivery(reservation)
    )
    if (!delivery) return

    let status = WhatsappMessageStatus.FAILED
    let providerMessageId: string | null = null
    try {
      const result = await this.provider.sendText(
        delivery.instanceName,
        delivery.number,
        delivery.text
      )
      if (
        result.outcome === WhatsappSendOutcome.SENT &&
        result.providerMessageId.trim().length > 0
      ) {
        status = WhatsappMessageStatus.SENT
        providerMessageId = result.providerMessageId
      }
    } catch {
      status = WhatsappMessageStatus.FAILED
    }
    await this.messages.completeQueuedOutbound(
      input,
      delivery.claimToken,
      status,
      providerMessageId
    )
  }

  private async prepareDelivery(reservation: QueuedOutboundReservation) {
    if (reservation.status === WhatsappMessageStatus.SENDING) {
      if (reservation.leaseExpiresAt !== null && reservation.leaseExpiresAt > Date.now()) {
        return null
      }
      await reservation.markFailed()
      return null
    }
    if (reservation.status !== WhatsappMessageStatus.PENDING_SEND) return null

    const { accountStatus, instanceName, recipientE164, text } = reservation
    if (
      accountStatus !== WhatsappAccountStatus.CONNECTED ||
      !instanceName ||
      !recipientE164 ||
      !/^\+[1-9][0-9]{1,14}$/u.test(recipientE164) ||
      !text
    ) {
      await reservation.markFailed()
      return null
    }

    const claimToken = await reservation.reserve()
    if (!claimToken) return null
    return { claimToken, instanceName, number: recipientE164.slice(1), text }
  }
}
