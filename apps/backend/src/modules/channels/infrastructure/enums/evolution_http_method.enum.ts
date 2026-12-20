export enum EvolutionHttpMethod {
  GET = 'GET',
  POST = 'POST',
  DELETE = 'DELETE',
}

export namespace EvolutionHttpMethod {
  const labels: Record<EvolutionHttpMethod, string> = {
    [EvolutionHttpMethod.GET]: 'Read',
    [EvolutionHttpMethod.POST]: 'Submit',
    [EvolutionHttpMethod.DELETE]: 'Delete',
  }

  export function label(value: EvolutionHttpMethod): string {
    return labels[value]
  }
}
