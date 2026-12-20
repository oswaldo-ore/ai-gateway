export enum McpToolTransportStatus {
  SUCCEEDED = 'SUCCEEDED',
  FAILED = 'FAILED',
  UNCERTAIN = 'UNCERTAIN',
}

export namespace McpToolTransportStatus {
  const labels: Record<McpToolTransportStatus, string> = {
    [McpToolTransportStatus.SUCCEEDED]: 'Succeeded',
    [McpToolTransportStatus.FAILED]: 'Failed',
    [McpToolTransportStatus.UNCERTAIN]: 'Uncertain',
  }

  export function label(value: McpToolTransportStatus): string {
    return labels[value]
  }
}
