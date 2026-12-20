export type McpJsonValue =
  null | boolean | number | string | readonly McpJsonValue[] | McpJsonObject

export type McpJsonObject = Readonly<{ [key: string]: McpJsonValue }>

export type DiscoveredMcpToolDto = Readonly<{
  name: string
  description?: string
  inputSchema: McpJsonObject
  annotations?: Readonly<{
    title?: string
    readOnlyHint?: boolean
    destructiveHint?: boolean
    idempotentHint?: boolean
    openWorldHint?: boolean
  }>
  protection: 'protected' | 'public'
}>
