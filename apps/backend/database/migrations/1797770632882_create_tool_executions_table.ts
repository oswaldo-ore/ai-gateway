import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'tool_executions'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.raw('gen_random_uuid()'))
      table.uuid('project_id').notNullable()
      table.uuid('conversation_id').notNullable()
      table.string('run_id', 255).notNullable()
      table.string('tool_call_id', 255).notNullable()
      table.string('proposal_fingerprint', 64).notNullable()
      table.timestamp('expires_at', { useTz: true }).notNullable()
      table.string('state', 24).notNullable()
      table.jsonb('result').nullable()
      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.unique(
        ['project_id', 'conversation_id', 'run_id', 'tool_call_id'],
        'tool_executions_proposal_uq'
      )
      table
        .foreign(['project_id', 'conversation_id'], 'tool_executions_project_conversation_fk')
        .references(['project_id', 'id'])
        .inTable('conversations')
        .onDelete('RESTRICT')
      table.check(
        "state IN ('UNCERTAIN', 'SUCCEEDED', 'FAILED')",
        [],
        'tool_executions_state_check'
      )
      table.check(
        "proposal_fingerprint ~ '^[0-9a-f]{64}$'",
        [],
        'tool_executions_fingerprint_check'
      )
      table.check(
        "(state = 'UNCERTAIN' AND result IS NULL) OR (state IN ('SUCCEEDED', 'FAILED') AND result IS NOT NULL AND jsonb_typeof(result) = 'object' AND pg_column_size(result) <= 4096 AND result->>'outcome' = state AND jsonb_typeof(result->'receipt') = 'string' AND result->>'receipt' ~ '^[A-Za-z0-9._:-]{1,128}$' AND result = jsonb_build_object('outcome', state, 'receipt', result->>'receipt'))",
        [],
        'tool_executions_state_result_check'
      )
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
