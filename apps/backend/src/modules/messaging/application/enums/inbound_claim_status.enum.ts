export enum InboundClaimStatus {
  CLAIMED = 'claimed',
  DUPLICATE = 'duplicate',
  CONTENTION = 'contention',
  SCOPE_UNAVAILABLE = 'scopeUnavailable',
  UNSUPPORTED_RECIPIENT = 'unsupportedRecipient',
  UNCERTAIN = 'uncertain',
}

export namespace InboundClaimStatus {
  const labels: Record<InboundClaimStatus, string> = {
    [InboundClaimStatus.CLAIMED]: 'Inbound message claimed',
    [InboundClaimStatus.DUPLICATE]: 'Inbound message already processed',
    [InboundClaimStatus.CONTENTION]: 'Inbound message claimed by another worker',
    [InboundClaimStatus.SCOPE_UNAVAILABLE]: 'Inbound message scope unavailable',
    [InboundClaimStatus.UNSUPPORTED_RECIPIENT]: 'Unsupported inbound recipient',
    [InboundClaimStatus.UNCERTAIN]: 'Inbound processing outcome uncertain',
  }

  export function label(value: InboundClaimStatus): string {
    return labels[value]
  }
}
