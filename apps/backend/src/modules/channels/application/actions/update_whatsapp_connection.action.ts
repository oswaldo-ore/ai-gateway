import { inject } from '@adonisjs/core'
import type { UpdateWhatsappConnectionDto } from '../dtos/update_whatsapp_connection.dto.js'
import { EvolutionConnectionState } from '../enums/evolution_connection_state.enum.js'
import { WhatsappAccountRepository } from '../../infrastructure/repositories/whatsapp_account.repository.js'
import { WhatsappAccountStatus } from '../../domain/enums/whatsapp_account_status.enum.js'

@inject()
export class UpdateWhatsappConnectionAction {
  constructor(private readonly repository: WhatsappAccountRepository) {}

  async execute(dto: UpdateWhatsappConnectionDto): Promise<void> {
    const status =
      dto.state === EvolutionConnectionState.OPEN
        ? WhatsappAccountStatus.CONNECTED
        : dto.state === EvolutionConnectionState.CONNECTING
          ? WhatsappAccountStatus.CONNECTING
          : WhatsappAccountStatus.DISCONNECTED
    const phoneE164 =
      dto.state === EvolutionConnectionState.OPEN && dto.wuid ? this.phoneFromWuid(dto.wuid) : null

    await this.repository.updateConnection(dto.projectId, dto.accountId, status, phoneE164)
  }

  private phoneFromWuid(wuid: string): string | null {
    const match = /^([1-9][0-9]{1,14})@s\.whatsapp\.net$/.exec(wuid)
    return match ? `+${match[1]}` : null
  }
}
