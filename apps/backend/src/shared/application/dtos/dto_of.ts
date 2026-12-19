export type DtoOf<Factory> = Factory extends { from(input: unknown): Promise<infer Output> }
  ? Output
  : never
