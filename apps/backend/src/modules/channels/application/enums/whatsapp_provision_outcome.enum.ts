export enum WhatsappProvisionOutcome {
  CREATED = 'created',
  CONFLICT = 'conflict',
  UNAVAILABLE = 'unavailable',
  FAILED = 'failed',
}

export namespace WhatsappProvisionOutcome {
  const labels: Record<WhatsappProvisionOutcome, string> = {
    [WhatsappProvisionOutcome.CREATED]: 'Account created',
    [WhatsappProvisionOutcome.CONFLICT]: 'Account already exists',
    [WhatsappProvisionOutcome.UNAVAILABLE]: 'Provisioning unavailable',
    [WhatsappProvisionOutcome.FAILED]: 'Provisioning failed',
  }

  export function label(value: WhatsappProvisionOutcome): string {
    return labels[value]
  }
}
