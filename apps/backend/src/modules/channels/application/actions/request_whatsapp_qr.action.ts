import { inject } from '@adonisjs/core'
import type { RequestWhatsappQrDto } from '../dtos/request_whatsapp_qr.dto.js'
import type { RequestWhatsappQrResult } from '../dtos/whatsapp_connection.dto.js'
import { WhatsappAccountRepository } from '../../infrastructure/repositories/whatsapp_account.repository.js'
import { WhatsappProviderContract } from '../contracts/whatsapp_provider.contract.js'
import { WhatsappConnectionOutcome } from '../enums/whatsapp_connection_outcome.enum.js'
import { WhatsappAccountStatus } from '../../domain/enums/whatsapp_account_status.enum.js'

@inject()
export class RequestWhatsappQrAction {
  constructor(
    private readonly repository: WhatsappAccountRepository,
    private readonly provider: WhatsappProviderContract
  ) {}

  async execute(input: RequestWhatsappQrDto, projectId: string): Promise<RequestWhatsappQrResult> {
    const account = await this.repository.find(projectId, input.accountId)
    if (!account) return { outcome: WhatsappConnectionOutcome.NOT_FOUND }
    if (account.status === WhatsappAccountStatus.PROVISIONING) {
      return { outcome: WhatsappConnectionOutcome.PROVISIONING }
    }
    return this.provider.requestQr(account.instanceName)
  }
}
