export type McpJsonValue =
  null | boolean | number | string | readonly McpJsonValue[] | McpJsonObject

export type McpJsonObject = Readonly<{ [key: string]: McpJsonValue }>

export type DiscoveredMcpToolDto = Readonly<{
  name: string
  description?: string
  inputSchema: McpJsonObject
  protection: 'protected' | 'public'
}>
