import { inject } from '@adonisjs/core'
import type { DisconnectWhatsappDto } from '../dtos/disconnect_whatsapp.dto.js'
import type { WhatsappConnectionOperationResult } from '../dtos/whatsapp_connection.dto.js'
import { WhatsappConnectionOutcome } from '../enums/whatsapp_connection_outcome.enum.js'
import { WhatsappAccountStatus } from '../../domain/enums/whatsapp_account_status.enum.js'
import { WhatsappAccountRepository } from '../../infrastructure/repositories/whatsapp_account.repository.js'
import { WhatsappProviderContract } from '../contracts/whatsapp_provider.contract.js'

@inject()
export class DisconnectWhatsappAction {
  constructor(
    private readonly repository: WhatsappAccountRepository,
    private readonly provider: WhatsappProviderContract
  ) {}

  async execute(
    input: DisconnectWhatsappDto,
    projectId: string
  ): Promise<WhatsappConnectionOperationResult> {
    const account = await this.repository.find(projectId, input.accountId)
    if (!account) return { outcome: WhatsappConnectionOutcome.NOT_FOUND }
    if (account.status === WhatsappAccountStatus.PROVISIONING) {
      return { outcome: WhatsappConnectionOutcome.PROVISIONING }
    }
    return this.provider.disconnect(account.instanceName)
  }
}
