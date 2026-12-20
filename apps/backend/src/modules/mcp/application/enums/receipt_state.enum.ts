export enum ReceiptState {
  UNCERTAIN = 'UNCERTAIN',
  SUCCEEDED = 'SUCCEEDED',
  FAILED = 'FAILED',
}

export namespace ReceiptState {
  const labels: Record<ReceiptState, string> = {
    [ReceiptState.UNCERTAIN]: 'Uncertain',
    [ReceiptState.SUCCEEDED]: 'Succeeded',
    [ReceiptState.FAILED]: 'Failed',
  }

  export function label(value: ReceiptState): string {
    return labels[value]
  }
}
