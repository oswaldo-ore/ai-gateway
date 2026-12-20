export enum AIProvider {
  GEMINI = 'GEMINI',
}

export namespace AIProvider {
  const labels: Record<AIProvider, string> = {
    [AIProvider.GEMINI]: 'Gemini',
  }

  export function label(value: AIProvider): string {
    return labels[value]
  }
}
