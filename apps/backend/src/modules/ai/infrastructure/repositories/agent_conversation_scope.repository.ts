import db from '@adonisjs/lucid/services/db'
import type { AgentConversationScopeDto } from '../../application/dtos/agent_conversation_scope.dto.js'

export class AgentConversationScopeRepository {
  async verify(scope: AgentConversationScopeDto): Promise<boolean> {
    const conversation = await db
      .from('conversations')
      .select('id')
      .where('id', scope.conversationId)
      .where('project_id', scope.projectId)
      .where('identity_id', scope.channelIdentityId)
      .where('thread_key', scope.threadKey)
      .where('status', 'OPEN')
      .first()
    return Boolean(conversation)
  }
}
