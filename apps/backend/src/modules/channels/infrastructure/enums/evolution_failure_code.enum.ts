export enum EvolutionFailureCode {
  UNAVAILABLE = 'unavailable',
  INVALID_CONFIGURATION = 'invalid_configuration',
  REQUEST_FAILED = 'request_failed',
  PROVIDER_REJECTED = 'provider_rejected',
  AUTHENTICATION_REJECTED = 'authentication_rejected',
  INSTANCE_NOT_FOUND = 'instance_not_found',
}

export namespace EvolutionFailureCode {
  const labels: Record<EvolutionFailureCode, string> = {
    [EvolutionFailureCode.UNAVAILABLE]: 'Evolution unavailable',
    [EvolutionFailureCode.INVALID_CONFIGURATION]: 'Invalid Evolution configuration',
    [EvolutionFailureCode.REQUEST_FAILED]: 'Evolution request failed',
    [EvolutionFailureCode.PROVIDER_REJECTED]: 'Evolution rejected the request',
    [EvolutionFailureCode.AUTHENTICATION_REJECTED]: 'Evolution authentication rejected',
    [EvolutionFailureCode.INSTANCE_NOT_FOUND]: 'Evolution instance not found',
  }

  export function label(value: EvolutionFailureCode): string {
    return labels[value]
  }
}
