import { inject } from '@adonisjs/core'
import type { ReceiveWebhookDto } from '../dtos/receive_webhook.dto.js'
import { EvolutionWebhookEvent } from '../enums/evolution_webhook_event.enum.js'
import { EvolutionWebhookOutcome } from '../enums/evolution_webhook_outcome.enum.js'
import {
  ResolveWhatsappAccountAction,
  ResolveWhatsappAccountDto,
  UpdateWhatsappConnectionAction,
  UpdateWhatsappConnectionDto,
} from '../../../channels/api.js'
import { ReceiveWhatsappMessageAction } from './receive_whatsapp_message.action.js'
import { ReceiveWhatsappMessageDto } from '../dtos/receive_whatsapp_message.dto.js'
import { UpdateWhatsappMessageStatusAction } from './update_whatsapp_message_status.action.js'
import { UpdateWhatsappMessageStatusDto } from '../dtos/update_whatsapp_message_status.dto.js'

@inject()
export class ReceiveWebhookAction {
  constructor(
    private readonly resolver: ResolveWhatsappAccountAction,
    private readonly connectionAction: UpdateWhatsappConnectionAction,
    private readonly messageAction: ReceiveWhatsappMessageAction,
    private readonly statusAction: UpdateWhatsappMessageStatusAction
  ) {}

  async execute(dto: ReceiveWebhookDto): Promise<EvolutionWebhookOutcome> {
    const binding = await this.resolver.execute(
      await ResolveWhatsappAccountDto.from({ instanceName: dto.instance })
    )
    if (!binding) return EvolutionWebhookOutcome.IGNORED

    if (dto.event === EvolutionWebhookEvent.CONNECTION_UPDATE) {
      if (!('state' in dto.data)) return EvolutionWebhookOutcome.IGNORED
      await this.connectionAction.execute(
        await UpdateWhatsappConnectionDto.from({
          projectId: binding.projectId,
          accountId: binding.accountId,
          state: dto.data.state,
          wuid: 'wuid' in dto.data ? dto.data.wuid : undefined,
        })
      )
      return EvolutionWebhookOutcome.ACCEPTED
    }

    if (dto.event === EvolutionWebhookEvent.MESSAGES_UPSERT) {
      if (!('key' in dto.data)) return EvolutionWebhookOutcome.IGNORED
      const accepted = await this.messageAction.execute(
        await ReceiveWhatsappMessageDto.from({
          projectId: binding.projectId,
          accountId: binding.accountId,
          fromMe: dto.data.key.fromMe,
          providerMessageId: dto.data.key.id,
          remoteJid: dto.data.key.remoteJid,
          remoteJidAlt: dto.data.key.remoteJidAlt,
          text: 'message' in dto.data ? dto.data.message?.conversation : undefined,
          replyToProviderMessageId:
            'contextInfo' in dto.data ? dto.data.contextInfo?.stanzaId : undefined,
        })
      )
      return accepted ? EvolutionWebhookOutcome.ACCEPTED : EvolutionWebhookOutcome.IGNORED
    }

    if (dto.event === EvolutionWebhookEvent.MESSAGES_UPDATE) {
      if (!('keyId' in dto.data)) return EvolutionWebhookOutcome.IGNORED
      const accepted = await this.statusAction.execute(
        await UpdateWhatsappMessageStatusDto.from({
          projectId: binding.projectId,
          fromMe: dto.data.fromMe,
          providerMessageId: dto.data.keyId,
          status: dto.data.status,
        })
      )
      return accepted ? EvolutionWebhookOutcome.ACCEPTED : EvolutionWebhookOutcome.IGNORED
    }

    return EvolutionWebhookOutcome.IGNORED
  }
}
