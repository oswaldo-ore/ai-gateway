import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'project_configs'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.raw('gen_random_uuid()'))
      table
        .uuid('project_id')
        .notNullable()
        .unique()
        .references('id')
        .inTable('projects')
        .onDelete('RESTRICT')
        .onUpdate('RESTRICT')
      table.string('agent_name', 100).notNullable()
      table.text('system_prompt').notNullable()
      table.string('model', 128).notNullable()
      table.integer('revision').notNullable().defaultTo(1)
      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.check(
        'char_length(system_prompt) BETWEEN 1 AND 20000',
        {},
        'project_configs_system_prompt_length'
      )
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
