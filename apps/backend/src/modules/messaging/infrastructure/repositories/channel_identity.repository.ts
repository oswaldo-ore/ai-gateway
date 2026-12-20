import ChannelIdentity from '../models/channel_identity.model.js'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'

export class ChannelIdentityRepository {
  async findOrCreate(
    projectId: string,
    accountId: string,
    externalSenderId: string,
    trx: TransactionClientContract
  ): Promise<string> {
    await trx
      .table('channel_identities')
      .insert({
        project_id: projectId,
        account_id: accountId,
        external_sender_id: externalSenderId,
      })
      .onConflict(['account_id', 'external_sender_id'])
      .ignore()
    const identity = await ChannelIdentity.query({ client: trx })
      .where('project_id', projectId)
      .where('account_id', accountId)
      .where('external_sender_id', externalSenderId)
      .first()
    if (!identity) throw new Error('Channel identity could not be resolved after upsert.')
    return identity.id
  }
}
