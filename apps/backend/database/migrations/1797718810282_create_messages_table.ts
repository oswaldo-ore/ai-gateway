import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'messages'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.raw('gen_random_uuid()'))
      table
        .uuid('project_id')
        .notNullable()
        .references('id')
        .inTable('projects')
        .onDelete('RESTRICT')
      table.uuid('conversation_id').nullable()
      table.string('recipient_e164', 16).nullable()
      table.string('direction', 8).notNullable()
      table.string('provider_message_id', 255).nullable()
      table.string('dedup_key', 255).notNullable()
      table.string('kind', 8).notNullable()
      table.text('text').nullable()
      table.string('status', 24).notNullable()
      table.integer('attempt_count').notNullable().defaultTo(0)
      table.timestamp('next_attempt_at', { useTz: true }).nullable()
      table.timestamp('claimed_until', { useTz: true }).nullable()
      table.uuid('claim_token').nullable()
      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())
      table
        .foreign(['project_id', 'conversation_id'], 'messages_project_conversation_fk')
        .references(['project_id', 'id'])
        .inTable('conversations')
        .onDelete('RESTRICT')
      table.unique(['project_id', 'dedup_key'])
      table.index(['project_id', 'conversation_id', 'created_at', 'id'])
      table.index(['status', 'next_attempt_at'])
      table.check("kind = 'TEXT'", [], 'messages_kind_check')
      table.check(
        "(direction = 'IN' AND conversation_id IS NOT NULL AND recipient_e164 IS NULL AND provider_message_id IS NOT NULL AND status IN ('RECEIVED', 'PROCESSING', 'PROCESSED')) OR (direction = 'OUT' AND recipient_e164 IS NOT NULL AND status IN ('PENDING_SEND', 'SENDING', 'SENT', 'FAILED', 'UNCERTAIN'))",
        [],
        'messages_direction_invariants_check'
      )
    })
    this.schema.raw(
      'CREATE UNIQUE INDEX messages_project_provider_message_uq ON messages (project_id, provider_message_id) WHERE provider_message_id IS NOT NULL'
    )
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
