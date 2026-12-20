export enum WhatsappAccountStatus {
  PROVISIONING = 'PROVISIONING',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  DISCONNECTED = 'DISCONNECTED',
}

export namespace WhatsappAccountStatus {
  const labels: Record<WhatsappAccountStatus, string> = {
    [WhatsappAccountStatus.PROVISIONING]: 'Provisioning',
    [WhatsappAccountStatus.CONNECTING]: 'Connecting',
    [WhatsappAccountStatus.CONNECTED]: 'Connected',
    [WhatsappAccountStatus.DISCONNECTED]: 'Disconnected',
  }

  export function label(value: WhatsappAccountStatus): string {
    return labels[value]
  }
}
