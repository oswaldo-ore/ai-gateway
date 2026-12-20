import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'whatsapp_accounts'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.raw('gen_random_uuid()'))
      table
        .uuid('project_id')
        .notNullable()
        .references('id')
        .inTable('projects')
        .onDelete('RESTRICT')
      table.string('instance_name', 128).notNullable().unique()
      table.string('status', 24).notNullable()
      table.string('phone_e164', 16).nullable()
      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.unique(['project_id'])
      table.unique(['project_id', 'id'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
