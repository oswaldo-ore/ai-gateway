import { inject } from '@adonisjs/core'
import type { SendWhatsappMessageDto } from '../dtos/send_message.dto.js'
import {
  GetWhatsappAccountAction,
  GetWhatsappAccountDto as GetWhatsappAccountDtoBuilder,
} from '../../../channels/api.js'
import {
  WhatsappAccountStatus,
  WhatsappProviderContract,
  WhatsappSendOutcome,
  type WhatsappTextSendResult,
} from '../../../channels/api.js'
import { WhatsappMessageStatus } from '../enums/whatsapp_message_status.enum.js'
import type { SendWhatsappMessageResult, WhatsappMessageDto } from '../dtos/whatsapp_message.dto.js'
import { MessageRepository } from '../../infrastructure/repositories/message.repository.js'

@inject()
export class SendWhatsappMessageAction {
  constructor(
    private readonly repository: MessageRepository,
    private readonly getAccount: GetWhatsappAccountAction,
    private readonly provider: WhatsappProviderContract
  ) {}

  async execute(
    input: SendWhatsappMessageDto,
    projectId: string
  ): Promise<SendWhatsappMessageResult> {
    const accountInput = await GetWhatsappAccountDtoBuilder.from({ accountId: input.accountId })
    const account = await this.getAccount.execute(accountInput, projectId)
    if (!account) return { outcome: WhatsappSendOutcome.ACCOUNT_NOT_FOUND }
    if (account.status !== WhatsappAccountStatus.CONNECTED)
      return { outcome: WhatsappSendOutcome.ACCOUNT_NOT_CONNECTED }

    const number = input.number.startsWith('+') ? input.number : `+${input.number}`
    const intent = await this.repository.createOutboundIntent({
      projectId,
      recipientE164: number,
      text: input.text,
    })
    const claim = await this.repository.claimOutbound(projectId, intent.id)
    if (!claim) throw new Error('Outbound message could not be claimed.')

    let providerResult: WhatsappTextSendResult
    try {
      providerResult = await this.provider.sendText(
        account.instanceName,
        number.slice(1),
        input.text
      )
    } catch {
      providerResult = { outcome: WhatsappSendOutcome.UNCERTAIN }
    }
    const status = this.messageStatus(providerResult)
    const message = await this.repository.completeOutboundClaim(
      projectId,
      intent.id,
      claim.claimToken,
      status,
      providerResult.outcome === WhatsappSendOutcome.SENT ? providerResult.providerMessageId : null
    )
    const finalMessage = message ?? (await this.repository.getOutboundMessage(projectId, intent.id))
    if (!finalMessage) throw new Error('Outbound message disappeared after provider dispatch.')
    return this.result(finalMessage.status, finalMessage)
  }

  private messageStatus(
    result: WhatsappTextSendResult
  ): WhatsappMessageStatus.SENT | WhatsappMessageStatus.FAILED | WhatsappMessageStatus.UNCERTAIN {
    if (result.outcome === WhatsappSendOutcome.SENT) return WhatsappMessageStatus.SENT
    if (result.outcome === WhatsappSendOutcome.UNCERTAIN) return WhatsappMessageStatus.UNCERTAIN
    return WhatsappMessageStatus.FAILED
  }

  private result(
    status: WhatsappMessageStatus,
    message: WhatsappMessageDto
  ): SendWhatsappMessageResult {
    if (status === WhatsappMessageStatus.SENT) return { outcome: WhatsappSendOutcome.SENT, message }
    if (status === WhatsappMessageStatus.UNCERTAIN)
      return { outcome: WhatsappSendOutcome.UNCERTAIN, message }
    return { outcome: WhatsappSendOutcome.FAILED, message }
  }
}
