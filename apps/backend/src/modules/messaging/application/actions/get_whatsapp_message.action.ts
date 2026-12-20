import { inject } from '@adonisjs/core'
import type { GetWhatsappMessageDto } from '../dtos/get_whatsapp_message.dto.js'
import type { WhatsappMessageDto } from '../dtos/whatsapp_message.dto.js'
import {
  GetWhatsappAccountAction,
  GetWhatsappAccountDto as GetWhatsappAccountDtoBuilder,
} from '../../../channels/api.js'
import { MessageRepository } from '../../infrastructure/repositories/message.repository.js'

@inject()
export class GetWhatsappMessageAction {
  constructor(
    private readonly repository: MessageRepository,
    private readonly getAccount: GetWhatsappAccountAction
  ) {}

  async execute(
    input: GetWhatsappMessageDto,
    projectId: string
  ): Promise<WhatsappMessageDto | null> {
    const accountInput = await GetWhatsappAccountDtoBuilder.from({ accountId: input.accountId })
    const account = await this.getAccount.execute(accountInput, projectId)
    if (!account) return null
    return this.repository.getOutboundMessage(projectId, input.messageId)
  }
}
