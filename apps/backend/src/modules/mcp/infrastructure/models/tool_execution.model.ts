import { DateTime } from 'luxon'
import { BaseModel, column } from '@adonisjs/lucid/orm'

export default class ToolExecution extends BaseModel {
  static table = 'tool_executions'

  @column({ isPrimary: true })
  declare id: string

  @column({ columnName: 'project_id' })
  declare projectId: string

  @column({ columnName: 'conversation_id' })
  declare conversationId: string

  @column({ columnName: 'run_id' })
  declare runId: string

  @column({ columnName: 'tool_call_id' })
  declare toolCallId: string

  @column({ columnName: 'proposal_fingerprint' })
  declare proposalFingerprint: string

  @column.dateTime({ columnName: 'expires_at' })
  declare expiresAt: DateTime

  @column()
  declare state: 'UNCERTAIN' | 'SUCCEEDED' | 'FAILED'

  @column()
  declare result: Readonly<{ outcome: 'SUCCEEDED' | 'FAILED'; receipt: string }> | null

  @column.dateTime({ autoCreate: true, columnName: 'created_at' })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true, columnName: 'updated_at' })
  declare updatedAt: DateTime
}
