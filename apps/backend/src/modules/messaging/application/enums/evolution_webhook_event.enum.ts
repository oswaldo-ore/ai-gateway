export enum EvolutionWebhookEvent {
  CONNECTION_UPDATE = 'connection.update',
  MESSAGES_UPSERT = 'messages.upsert',
  MESSAGES_UPDATE = 'messages.update',
}

export namespace EvolutionWebhookEvent {
  const labels: Record<EvolutionWebhookEvent, string> = {
    [EvolutionWebhookEvent.CONNECTION_UPDATE]: 'Connection update',
    [EvolutionWebhookEvent.MESSAGES_UPSERT]: 'Messages upsert',
    [EvolutionWebhookEvent.MESSAGES_UPDATE]: 'Messages update',
  }

  export function label(value: EvolutionWebhookEvent): string {
    return labels[value]
  }
}
