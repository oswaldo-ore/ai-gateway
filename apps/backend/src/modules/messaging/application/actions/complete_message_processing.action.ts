import { inject } from '@adonisjs/core'
import type { CompleteMessageProcessingDto } from '../dtos/complete_message_processing.dto.js'
import { MessageRepository } from '../../infrastructure/repositories/message.repository.js'

@inject()
export class CompleteMessageProcessingAction {
  constructor(private readonly messages: MessageRepository) {}

  async execute(input: CompleteMessageProcessingDto): Promise<boolean> {
    if (input.confirmationFingerprint !== undefined && input.replyText === null) {
      throw new Error('Confirmation fingerprint requires a reply.')
    }
    if (input.replyText !== null && !input.recipientE164) {
      throw new Error('Claimed inbound recipient is missing its verified E.164 value.')
    }
    return this.messages.completeInbound(input)
  }
}
