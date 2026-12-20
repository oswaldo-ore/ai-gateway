import type { WhatsappAccountStatus } from '../../../channels/api.js'
import type { WhatsappMessageStatus } from '../enums/whatsapp_message_status.enum.js'

export type QueuedOutboundReservation = Readonly<{
  status: WhatsappMessageStatus
  leaseExpiresAt: number | null
  accountStatus: WhatsappAccountStatus | null
  instanceName: string | null
  recipientE164: string | null
  text: string | null
  reserve(): Promise<string | null>
  markFailed(): Promise<void>
}>
