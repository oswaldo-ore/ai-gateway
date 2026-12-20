import type { WhatsappConnectionOutcome } from '../enums/whatsapp_connection_outcome.enum.js'

export type WhatsappQrDto = Readonly<{
  code?: string
  base64?: string
  count?: number
  pairingCode?: string
}>

export type WhatsappConnectionOperationResult = Readonly<{
  outcome: WhatsappConnectionOutcome
}>

export type RequestWhatsappQrResult = Readonly<{
  outcome: WhatsappConnectionOutcome
  qr?: WhatsappQrDto
}>
