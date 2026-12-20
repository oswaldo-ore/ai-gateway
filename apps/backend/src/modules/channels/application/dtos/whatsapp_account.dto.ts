import type { WhatsappAccountStatus } from '../../domain/enums/whatsapp_account_status.enum.js'
import type { WhatsappProvisionOutcome } from '../enums/whatsapp_provision_outcome.enum.js'

export type WhatsappAccountDto = Readonly<{
  id: string
  status: WhatsappAccountStatus
  phoneE164: string | null
  instanceName: string
}>

export type CreateWhatsappAccountResult =
  | Readonly<{ kind: WhatsappProvisionOutcome.CREATED; account: WhatsappAccountDto }>
  | Readonly<{ kind: Exclude<WhatsappProvisionOutcome, WhatsappProvisionOutcome.CREATED> }>
