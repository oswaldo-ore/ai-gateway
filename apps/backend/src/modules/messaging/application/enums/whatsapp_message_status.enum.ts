export enum WhatsappMessageStatus {
  RECEIVED = 'RECEIVED',
  PROCESSING = 'PROCESSING',
  PROCESSED = 'PROCESSED',
  PENDING_SEND = 'PENDING_SEND',
  SENDING = 'SENDING',
  SENT = 'SENT',
  FAILED = 'FAILED',
  UNCERTAIN = 'UNCERTAIN',
}

export const whatsappMessageStatusLabels: Record<WhatsappMessageStatus, string> = {
  [WhatsappMessageStatus.RECEIVED]: 'Received',
  [WhatsappMessageStatus.PROCESSING]: 'Processing',
  [WhatsappMessageStatus.PROCESSED]: 'Processed',
  [WhatsappMessageStatus.PENDING_SEND]: 'Pending send',
  [WhatsappMessageStatus.SENDING]: 'Sending',
  [WhatsappMessageStatus.SENT]: 'Sent',
  [WhatsappMessageStatus.FAILED]: 'Failed',
  [WhatsappMessageStatus.UNCERTAIN]: 'Uncertain',
}

export namespace WhatsappMessageStatus {
  export function label(value: WhatsappMessageStatus): string {
    return whatsappMessageStatusLabels[value]
  }
}
