export enum WhatsappMessageDirection {
  IN = 'IN',
  OUT = 'OUT',
}

export const whatsappMessageDirectionLabels: Record<WhatsappMessageDirection, string> = {
  [WhatsappMessageDirection.IN]: 'Inbound',
  [WhatsappMessageDirection.OUT]: 'Outbound',
}

export namespace WhatsappMessageDirection {
  export function label(value: WhatsappMessageDirection): string {
    return whatsappMessageDirectionLabels[value]
  }
}
