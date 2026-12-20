import type { DiscoveredMcpToolDto, McpJsonObject } from '../../../projects/api.js'

export type McpToolTransportInput = Readonly<{
  endpoint: string
  tool: DiscoveredMcpToolDto
  args: McpJsonObject
  expiresAtMs: number
}>
