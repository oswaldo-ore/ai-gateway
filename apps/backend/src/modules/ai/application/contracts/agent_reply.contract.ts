import type { DiscoveredMcpToolDto, ProjectConfigDto } from '../../../projects/api.js'
import type { AgentConversationScopeDto } from '../dtos/agent_conversation_scope.dto.js'
import type { AgentReplyDto } from '../dtos/agent_reply.dto.js'

export type AgentTurn = Readonly<{
  scope: AgentConversationScopeDto
  config: ProjectConfigDto
  text: string
  catalog: Readonly<{
    tools: readonly DiscoveredMcpToolDto[]
    endpointFingerprint: string
  }> | null
}>

export abstract class AgentReplyContract {
  abstract verifyScope(input: AgentConversationScopeDto): Promise<boolean>
  abstract reply(input: AgentTurn): Promise<AgentReplyDto>
}
