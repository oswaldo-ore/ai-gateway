import type { AgentToolDispatchInput } from '../../../ai/application/types/agent_tool_dispatch_input.type.js'
import type { DiscoveredMcpToolDto } from '../../../projects/application/dtos/discovered_mcp_tool.dto.js'

export type ToolDispatchAuthorization =
  | Readonly<{ kind: 'direct_read'; tool: DiscoveredMcpToolDto }>
  | Readonly<{
      kind: 'confirmed'
      tool: DiscoveredMcpToolDto
      grant: NonNullable<AgentToolDispatchInput['approvalGrant']>
    }>

export type ToolDispatchResult =
  Readonly<{ status: 'unavailable' }> | Readonly<{ status: 'uncertain' }>
