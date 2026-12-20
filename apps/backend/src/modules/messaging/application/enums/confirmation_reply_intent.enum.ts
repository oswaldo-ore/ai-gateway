export enum ConfirmationReplyIntent {
  AFFIRM = 'affirm',
  REJECT = 'reject',
  AMBIGUOUS = 'ambiguous',
  CHANGED_INTENT = 'changedIntent',
}

export namespace ConfirmationReplyIntent {
  const labels: Record<ConfirmationReplyIntent, string> = {
    [ConfirmationReplyIntent.AFFIRM]: 'Affirm confirmation',
    [ConfirmationReplyIntent.REJECT]: 'Reject confirmation',
    [ConfirmationReplyIntent.AMBIGUOUS]: 'Ambiguous reply',
    [ConfirmationReplyIntent.CHANGED_INTENT]: 'Changed intent',
  }

  export function label(value: ConfirmationReplyIntent): string {
    return labels[value]
  }
}
