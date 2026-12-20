import type {
  RequestWhatsappQrResult,
  WhatsappConnectionOperationResult,
} from '../dtos/whatsapp_connection.dto.js'
import type { WhatsappProvisionOutcome } from '../enums/whatsapp_provision_outcome.enum.js'
import type { WhatsappSendOutcome } from '../enums/whatsapp_send_outcome.enum.js'

export type ProvisionWhatsappInstance = Readonly<{ instanceName: string }>
export type WhatsappQrResult = RequestWhatsappQrResult
export type WhatsappOperationResult = WhatsappConnectionOperationResult
export type ProviderResult = Readonly<{
  kind: Exclude<WhatsappProvisionOutcome, WhatsappProvisionOutcome.CONFLICT>
}>
export type WhatsappTextSendResult =
  | Readonly<{ outcome: WhatsappSendOutcome.SENT; providerMessageId: string }>
  | Readonly<{
      outcome:
        WhatsappSendOutcome.FAILED | WhatsappSendOutcome.UNCERTAIN | WhatsappSendOutcome.UNAVAILABLE
    }>

export abstract class WhatsappProviderContract {
  abstract isConfigured(): boolean
  abstract provision(input: ProvisionWhatsappInstance): Promise<ProviderResult>
  abstract requestQr(instanceName: string): Promise<WhatsappQrResult>
  abstract disconnect(instanceName: string): Promise<WhatsappOperationResult>
  abstract reconnect(instanceName: string): Promise<WhatsappQrResult>
  abstract sendText(
    instanceName: string,
    number: string,
    text: string
  ): Promise<WhatsappTextSendResult>
}
