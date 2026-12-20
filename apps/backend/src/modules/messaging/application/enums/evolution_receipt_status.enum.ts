export enum EvolutionReceiptStatus {
  ERROR = 'ERROR',
  PENDING = 'PENDING',
  SERVER_ACK = 'SERVER_ACK',
  DELIVERY_ACK = 'DELIVERY_ACK',
  READ = 'READ',
  PLAYED = 'PLAYED',
  DELETED = 'DELETED',
}

export namespace EvolutionReceiptStatus {
  const labels: Record<EvolutionReceiptStatus, string> = {
    [EvolutionReceiptStatus.ERROR]: 'Error',
    [EvolutionReceiptStatus.PENDING]: 'Pending',
    [EvolutionReceiptStatus.SERVER_ACK]: 'Server acknowledged',
    [EvolutionReceiptStatus.DELIVERY_ACK]: 'Delivered',
    [EvolutionReceiptStatus.READ]: 'Read',
    [EvolutionReceiptStatus.PLAYED]: 'Played',
    [EvolutionReceiptStatus.DELETED]: 'Deleted',
  }

  export function label(value: EvolutionReceiptStatus): string {
    return labels[value]
  }
}
