import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'channel_identities'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.raw('gen_random_uuid()'))
      table.uuid('project_id').notNullable()
      table.uuid('account_id').notNullable()
      table.string('external_sender_id', 255).notNullable()
      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.unique(['project_id', 'id'])
      table.unique(['account_id', 'external_sender_id'])
      table
        .foreign(['project_id', 'account_id'], 'channel_identities_project_account_fk')
        .references(['project_id', 'id'])
        .inTable('whatsapp_accounts')
        .onDelete('RESTRICT')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
