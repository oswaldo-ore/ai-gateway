import type { AgentConversationScopeDto } from '../dtos/agent_conversation_scope.dto.js'
import type { NativePendingToolCall } from '../types/native_pending_tool_call.type.js'

export abstract class AgentProposalContract {
  abstract pending(scope: AgentConversationScopeDto): Promise<NativePendingToolCall | null>
  abstract decline(scope: AgentConversationScopeDto, call: NativePendingToolCall): Promise<boolean>
}
