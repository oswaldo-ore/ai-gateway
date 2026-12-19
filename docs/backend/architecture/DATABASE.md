# DATABASE

## Rules
PostgreSQL 17 target; install pg and replace SQLite in separate task. Lucid owns Gateway migrations; least privilege, scoped queries, foreign keys, unique constraints and shared transaction connection. Proposed public/mastra schema split requires verification; otherwise separate database. No secrets.

## Example

```ts
// Connection fragment
{ client: 'pg', connection: {
  host: env.get('DB_HOST'), port: env.get('DB_PORT'),
  user: env.get('DB_USER'), password: env.get('DB_PASSWORD'),
  database: env.get('DB_DATABASE'),
} }
```

```ts
// Migration up() fragment
this.schema.createTable('projects', (table) => {
  table.increments('id')
  table.string('name', 100).notNullable()
})
```

```ts
await db.transaction(async (trx) => {
  await trx.table('projects').insert({ name: 'Demo' })
})
```


Examples describe target architecture, not authorization to implement or evidence of tested code.

## ORM policy
Use Lucid ORM and its Schema Builder for migrations, models, relationships, queries and transactions. Repositories own persistence. Prefer ORM/query builder over raw SQL; raw SQL requires a documented technical reason and parameter binding. No SQL concatenation or direct persistence in Actions or Controllers. Tables and columns use snake_case; TypeScript model attributes and DTO fields use camelCase. Keep native Lucid naming strategy.

```ts
import { BaseSchema } from '@adonisjs/lucid/schema'
export default class extends BaseSchema {
  protected tableName = 'channel_accounts'
  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary()
      table.uuid('project_id').notNullable()
      table.uuid('provider_id').notNullable()
      table.timestamp('created_at', { useTz: true })
    })
  }
  async down() { this.schema.dropTable(this.tableName) }
}
```
Illustrative migration only; define foreign keys and UUID generation in the approved schema.
