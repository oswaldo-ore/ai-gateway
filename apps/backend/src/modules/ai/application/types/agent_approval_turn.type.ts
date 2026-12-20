import type {
  DiscoveredMcpToolDto,
  ProjectConfigDto,
  McpJsonObject,
} from '../../../projects/api.js'
import type { AgentConversationScopeDto } from '../dtos/agent_conversation_scope.dto.js'
import type { AgentTurnDto } from '../dtos/agent_turn.dto.js'
import type { AgentApprovalGrant } from './agent_tool_dispatch_input.type.js'

export type AgentApprovalTurn = Readonly<{
  scope: AgentConversationScopeDto
  tool: DiscoveredMcpToolDto
  endpointFingerprint: string
  config: ProjectConfigDto
  catalog: NonNullable<AgentTurnDto['catalog']>
  runId: string
  toolCallId: string
  arguments: McpJsonObject
  approvalGrant: AgentApprovalGrant
}>
