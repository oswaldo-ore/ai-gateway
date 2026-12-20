import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'conversations'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.raw('gen_random_uuid()'))
      table.uuid('project_id').notNullable()
      table.uuid('identity_id').notNullable()
      table.string('thread_key', 255).notNullable()
      table.string('status', 16).notNullable().defaultTo('OPEN')
      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.unique(['project_id', 'id'])
      table.unique(['project_id', 'thread_key'])
      table
        .foreign(['project_id', 'identity_id'], 'conversations_project_identity_fk')
        .references(['project_id', 'id'])
        .inTable('channel_identities')
        .onDelete('RESTRICT')
      table.check("status = 'OPEN'", [], 'conversations_status_check')
    })
    this.schema.raw(
      "CREATE UNIQUE INDEX conversations_one_open_identity_uq ON conversations (project_id, identity_id) WHERE status = 'OPEN'"
    )
  }

  async down() {
    this.schema.raw('DROP INDEX IF EXISTS conversations_one_open_identity_uq')
    this.schema.dropTable(this.tableName)
  }
}
