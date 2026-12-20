export enum MessageConfirmationStatus {
  PRESENTED = 'confirmationPresented',
  CANDIDATE = 'confirmationCandidate',
  CANCELLED = 'confirmationCancelled',
  AMBIGUOUS = 'confirmationAmbiguous',
  STALE = 'confirmationStale',
  EXPIRED = 'confirmationExpired',
  UNAVAILABLE = 'confirmationUnavailable',
  MISMATCH = 'confirmationMismatch',
  DECLINE_FAILED = 'confirmationDeclineFailed',
  CHANGED_INTENT_FAILED = 'confirmationChangedIntentFailed',
}

export namespace MessageConfirmationStatus {
  const labels: Record<MessageConfirmationStatus, string> = {
    [MessageConfirmationStatus.PRESENTED]: 'Confirmation presented',
    [MessageConfirmationStatus.CANDIDATE]: 'Confirmation candidate ready',
    [MessageConfirmationStatus.CANCELLED]: 'Confirmation cancelled',
    [MessageConfirmationStatus.AMBIGUOUS]: 'Ambiguous confirmation reply',
    [MessageConfirmationStatus.STALE]: 'Confirmation reference is stale',
    [MessageConfirmationStatus.EXPIRED]: 'Confirmation expired',
    [MessageConfirmationStatus.UNAVAILABLE]: 'Confirmation unavailable',
    [MessageConfirmationStatus.MISMATCH]: 'Confirmation does not match',
    [MessageConfirmationStatus.DECLINE_FAILED]: 'Confirmation decline failed',
    [MessageConfirmationStatus.CHANGED_INTENT_FAILED]: 'Changed intent decline failed',
  }

  export function label(value: MessageConfirmationStatus): string {
    return labels[value]
  }
}
