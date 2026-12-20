import type { WhatsappSendOutcome } from '../../../channels/application/enums/whatsapp_send_outcome.enum.js'
import type { WhatsappMessageStatus } from '../enums/whatsapp_message_status.enum.js'

export type WhatsappMessageDto = Readonly<{
  id: string
  number: string
  text: string
  status: WhatsappMessageStatus
}>

export type SendWhatsappMessageResult =
  | Readonly<{ outcome: WhatsappSendOutcome.ACCOUNT_NOT_FOUND }>
  | Readonly<{ outcome: WhatsappSendOutcome.ACCOUNT_NOT_CONNECTED }>
  | Readonly<{
      outcome: WhatsappSendOutcome.SENT | WhatsappSendOutcome.FAILED | WhatsappSendOutcome.UNCERTAIN
      message: WhatsappMessageDto
    }>
