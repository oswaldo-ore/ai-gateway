import { inject } from '@adonisjs/core'
import type { ResolveWhatsappAccountDto } from '../dtos/resolve_whatsapp_account.dto.js'
import { WhatsappAccountRepository } from '../../infrastructure/repositories/whatsapp_account.repository.js'

export type ResolvedWhatsappAccount = Readonly<{ projectId: string; accountId: string }>

@inject()
export class ResolveWhatsappAccountAction {
  constructor(private readonly repository: WhatsappAccountRepository) {}

  async execute(dto: ResolveWhatsappAccountDto): Promise<ResolvedWhatsappAccount | null> {
    return this.repository.findBindingByInstance(dto.instanceName)
  }
}
