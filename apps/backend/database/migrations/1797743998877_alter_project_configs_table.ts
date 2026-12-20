import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'project_configs'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('provider', 24).notNullable().defaultTo('GEMINI')
    })
    this.schema.raw(
      "ALTER TABLE project_configs ADD CONSTRAINT project_configs_provider_check CHECK (provider = 'GEMINI')"
    )
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('model')
    })
  }

  async down() {
    // The previous arbitrary model values are not recoverable after provider normalization.
    this.schema.alterTable(this.tableName, (table) => {
      table.string('model', 128).notNullable().defaultTo('gemini-2.5-flash')
    })
    this.schema.raw(
      'ALTER TABLE project_configs DROP CONSTRAINT IF EXISTS project_configs_provider_check'
    )
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('provider')
    })
  }
}
