import type { DiscoveredMcpToolDto, McpJsonObject } from '../../../projects/api.js'
import type { McpToolTransportInput } from '../types/mcp_tool_transport_input.type.js'
import type { McpToolTransportOutcome } from '../types/mcp_tool_transport_outcome.type.js'

export abstract class McpToolTransportContract {
  abstract validArguments(tool: DiscoveredMcpToolDto, args: McpJsonObject): boolean
  abstract dispatch(input: McpToolTransportInput): Promise<McpToolTransportOutcome>
}
