export enum WhatsappSendOutcome {
  SENT = 'sent',
  FAILED = 'failed',
  UNCERTAIN = 'uncertain',
  UNAVAILABLE = 'unavailable',
  ACCOUNT_NOT_FOUND = 'account_not_found',
  ACCOUNT_NOT_CONNECTED = 'account_not_connected',
  MESSAGE_NOT_FOUND = 'message_not_found',
}

export const whatsappSendOutcomeLabels: Record<WhatsappSendOutcome, string> = {
  [WhatsappSendOutcome.SENT]: 'Sent',
  [WhatsappSendOutcome.FAILED]: 'Failed',
  [WhatsappSendOutcome.UNCERTAIN]: 'Uncertain',
  [WhatsappSendOutcome.UNAVAILABLE]: 'Unavailable',
  [WhatsappSendOutcome.ACCOUNT_NOT_FOUND]: 'Account not found',
  [WhatsappSendOutcome.ACCOUNT_NOT_CONNECTED]: 'Account is not connected',
  [WhatsappSendOutcome.MESSAGE_NOT_FOUND]: 'Message not found',
}

export namespace WhatsappSendOutcome {
  export function label(value: WhatsappSendOutcome): string {
    return whatsappSendOutcomeLabels[value]
  }
}
