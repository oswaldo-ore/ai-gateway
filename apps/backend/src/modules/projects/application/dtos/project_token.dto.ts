export type ProjectTokenDto =
  | Readonly<{ status: 'issued'; projectId: string; secret: string }>
  | Readonly<{ status: 'notFound'; projectId: string }>
  | Readonly<{ status: 'conflict'; projectId: string }>
