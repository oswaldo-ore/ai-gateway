export enum WhatsappConnectionOutcome {
  QR_AVAILABLE = 'qr_available',
  PENDING = 'pending',
  ALREADY_OPEN = 'already_open',
  NOT_FOUND = 'not_found',
  PROVISIONING = 'provisioning',
  UNAVAILABLE = 'unavailable',
  FAILED = 'failed',
  SUCCESS = 'success',
}

export namespace WhatsappConnectionOutcome {
  const labels: Record<WhatsappConnectionOutcome, string> = {
    [WhatsappConnectionOutcome.QR_AVAILABLE]: 'QR available',
    [WhatsappConnectionOutcome.PENDING]: 'Connection pending',
    [WhatsappConnectionOutcome.ALREADY_OPEN]: 'Already connected',
    [WhatsappConnectionOutcome.NOT_FOUND]: 'Account not found',
    [WhatsappConnectionOutcome.PROVISIONING]: 'Account is provisioning',
    [WhatsappConnectionOutcome.UNAVAILABLE]: 'Provider unavailable',
    [WhatsappConnectionOutcome.FAILED]: 'Provider operation failed',
    [WhatsappConnectionOutcome.SUCCESS]: 'Operation accepted',
  }

  export function label(value: WhatsappConnectionOutcome): string {
    return labels[value]
  }
}
