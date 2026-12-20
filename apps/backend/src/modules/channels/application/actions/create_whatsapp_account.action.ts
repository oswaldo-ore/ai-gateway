import { inject } from '@adonisjs/core'
import type { CreateWhatsappAccountDto } from '../dtos/create_whatsapp_account.dto.js'
import { WhatsappAccountRepository } from '../../infrastructure/repositories/whatsapp_account.repository.js'
import { WhatsappProviderContract } from '../contracts/whatsapp_provider.contract.js'
import { randomUUID } from 'node:crypto'
import type { CreateWhatsappAccountResult } from '../dtos/whatsapp_account.dto.js'
import { WhatsappProvisionOutcome } from '../enums/whatsapp_provision_outcome.enum.js'

@inject()
export class CreateWhatsappAccountAction {
  constructor(
    private readonly repository: WhatsappAccountRepository,
    private readonly provider: WhatsappProviderContract
  ) {}

  async execute(input: CreateWhatsappAccountDto): Promise<CreateWhatsappAccountResult> {
    if (!this.provider.isConfigured()) {
      return { kind: WhatsappProvisionOutcome.UNAVAILABLE }
    }
    const instanceName = `gw-${randomUUID()}`
    const account = await this.repository.create(input.projectId, instanceName)
    if (!account) return { kind: WhatsappProvisionOutcome.CONFLICT }
    const result = await this.provider.provision({ instanceName })
    if (result.kind !== WhatsappProvisionOutcome.CREATED) return { kind: result.kind }
    await this.repository.setDisconnected(input.projectId, account.id)
    const current = await this.repository.find(input.projectId, account.id)
    if (!current) throw new Error('Provisioned WhatsApp account disappeared.')
    return { kind: WhatsappProvisionOutcome.CREATED, account: current }
  }
}
