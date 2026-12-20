import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import Conversation from '../models/conversation.model.js'

export class ConversationRepository {
  async findOrCreateOpen(
    projectId: string,
    identityId: string,
    trx: TransactionClientContract
  ): Promise<string> {
    await trx
      .table('conversations')
      .insert({
        project_id: projectId,
        identity_id: identityId,
        thread_key: identityId,
        status: 'OPEN',
      })
      .onConflict()
      .ignore()
    const conversation = await Conversation.query({ client: trx })
      .where('project_id', projectId)
      .where('identity_id', identityId)
      .where('status', 'OPEN')
      .first()
    if (!conversation) throw new Error('Open conversation could not be resolved after upsert.')
    return conversation.id
  }
}
