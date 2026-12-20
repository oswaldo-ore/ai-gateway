import { inject } from '@adonisjs/core'
import type { GetWhatsappAccountDto } from '../dtos/get_whatsapp_account.dto.js'
import type { WhatsappAccountDto } from '../dtos/whatsapp_account.dto.js'
import { WhatsappAccountRepository } from '../../infrastructure/repositories/whatsapp_account.repository.js'

@inject()
export class GetWhatsappAccountAction {
  constructor(private readonly repository: WhatsappAccountRepository) {}
  async execute(
    input: GetWhatsappAccountDto,
    projectId: string
  ): Promise<WhatsappAccountDto | null> {
    return this.repository.find(projectId, input.accountId)
  }
}
