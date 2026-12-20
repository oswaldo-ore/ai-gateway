import { inject } from '@adonisjs/core'
import type { ReceiveWhatsappMessageDto } from '../dtos/receive_whatsapp_message.dto.js'
import { MessageRepository } from '../../infrastructure/repositories/message.repository.js'

@inject()
export class ReceiveWhatsappMessageAction {
  constructor(private readonly repository: MessageRepository) {}

  async execute(dto: ReceiveWhatsappMessageDto): Promise<boolean> {
    if (dto.fromMe || !dto.providerMessageId || !dto.remoteJid || dto.text === undefined)
      return false
    const senderId = this.senderId(dto.remoteJid, dto.remoteJidAlt)
    if (!senderId) return false

    await this.repository.acceptInbound({
      projectId: dto.projectId,
      accountId: dto.accountId,
      senderId,
      providerMessageId: dto.providerMessageId,
      text: dto.text,
      ...(dto.replyToProviderMessageId === undefined
        ? {}
        : { replyToProviderMessageId: dto.replyToProviderMessageId }),
    })
    return true
  }

  private senderId(remoteJid: string, remoteJidAlt?: string): string | null {
    const phone = /^([1-9][0-9]{1,14})@s\.whatsapp\.net$/
    const lid = /^[0-9]+@lid$/
    if (phone.test(remoteJid)) return remoteJid
    if (lid.test(remoteJid)) {
      const alternate = remoteJidAlt?.match(phone)
      return alternate?.[0] ?? remoteJid
    }
    return null
  }
}
