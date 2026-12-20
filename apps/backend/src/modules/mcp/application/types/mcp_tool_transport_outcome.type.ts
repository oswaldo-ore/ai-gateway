import type { McpJsonValue } from '../../../projects/api.js'
import type { McpToolTransportStatus } from '../enums/mcp_tool_transport_status.enum.js'

export type McpToolTransportOutcome =
  | Readonly<{ status: McpToolTransportStatus.SUCCEEDED; result: McpJsonValue }>
  | Readonly<{ status: McpToolTransportStatus.FAILED }>
  | Readonly<{ status: McpToolTransportStatus.UNCERTAIN }>
