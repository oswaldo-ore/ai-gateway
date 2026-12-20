import { inject } from '@adonisjs/core'
import type { GetWhatsappStatusDto } from '../dtos/get_whatsapp_status.dto.js'
import type { WhatsappAccountDto } from '../dtos/whatsapp_account.dto.js'
import { WhatsappAccountRepository } from '../../infrastructure/repositories/whatsapp_account.repository.js'

@inject()
export class GetWhatsappStatusAction {
  constructor(private readonly repository: WhatsappAccountRepository) {}

  async execute(
    input: GetWhatsappStatusDto,
    projectId: string
  ): Promise<WhatsappAccountDto | null> {
    return this.repository.find(projectId, input.accountId)
  }
}
