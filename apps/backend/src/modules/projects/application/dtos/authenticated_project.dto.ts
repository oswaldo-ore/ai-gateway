export type AuthenticatedProjectDto =
  Readonly<{ id: string }> | Readonly<{ status: 'unauthorized' | 'forbidden' }>
