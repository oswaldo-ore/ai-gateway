export enum EvolutionConnectionState {
  OPEN = 'open',
  CONNECTING = 'connecting',
  CLOSE = 'close',
  REFUSED = 'refused',
}

export namespace EvolutionConnectionState {
  const labels: Record<EvolutionConnectionState, string> = {
    [EvolutionConnectionState.OPEN]: 'Open',
    [EvolutionConnectionState.CONNECTING]: 'Connecting',
    [EvolutionConnectionState.CLOSE]: 'Close',
    [EvolutionConnectionState.REFUSED]: 'Refused',
  }

  export function label(value: EvolutionConnectionState): string {
    return labels[value]
  }
}
