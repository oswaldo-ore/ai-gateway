import type { DiscoveredMcpToolDto, ProjectConfigDto } from '../../../projects/api.js'
import type { AgentConversationScopeDto } from './agent_conversation_scope.dto.js'

export type AgentTurnDto = Readonly<{
  scope: AgentConversationScopeDto
  config: ProjectConfigDto
  text: string
  catalog: Readonly<{
    tools: readonly DiscoveredMcpToolDto[]
    endpointFingerprint: string
  }> | null
}>
