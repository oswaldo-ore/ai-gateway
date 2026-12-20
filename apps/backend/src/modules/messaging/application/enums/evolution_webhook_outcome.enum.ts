export enum EvolutionWebhookOutcome {
  ACCEPTED = 'accepted',
  IGNORED = 'ignored',
}

export namespace EvolutionWebhookOutcome {
  const labels: Record<EvolutionWebhookOutcome, string> = {
    [EvolutionWebhookOutcome.ACCEPTED]: 'Accepted',
    [EvolutionWebhookOutcome.IGNORED]: 'Ignored',
  }

  export function label(value: EvolutionWebhookOutcome): string {
    return labels[value]
  }
}
