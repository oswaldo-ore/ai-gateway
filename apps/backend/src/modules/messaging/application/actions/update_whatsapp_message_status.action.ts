import { inject } from '@adonisjs/core'
import type { UpdateWhatsappMessageStatusDto } from '../dtos/update_whatsapp_message_status.dto.js'
import { EvolutionReceiptStatus } from '../enums/evolution_receipt_status.enum.js'
import { WhatsappMessageStatus } from '../enums/whatsapp_message_status.enum.js'
import { MessageRepository } from '../../infrastructure/repositories/message.repository.js'

@inject()
export class UpdateWhatsappMessageStatusAction {
  constructor(private readonly repository: MessageRepository) {}

  async execute(dto: UpdateWhatsappMessageStatusDto): Promise<boolean> {
    if (!dto.fromMe || !dto.providerMessageId) return false
    const status =
      dto.status === EvolutionReceiptStatus.ERROR
        ? WhatsappMessageStatus.FAILED
        : dto.status === EvolutionReceiptStatus.SERVER_ACK ||
            dto.status === EvolutionReceiptStatus.DELIVERY_ACK ||
            dto.status === EvolutionReceiptStatus.READ
          ? WhatsappMessageStatus.SENT
          : null
    if (status === null) return false

    await this.repository.updateOutboundReceipt(dto.projectId, dto.providerMessageId, status)
    return true
  }
}
