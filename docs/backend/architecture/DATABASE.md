# DATABASE

## Database Configuration
- PostgreSQL 17 is the target. The starter still uses SQLite; installing pg and switching configuration is a separate approved implementation task.
- Centralize connection configuration in `apps/backend/config/database.ts` using native Lucid defineConfig and the validated environment service.
- Declare database environment variables in `apps/backend/start/env.ts`; provide non-secret examples in `apps/backend/.env.example`. Runtime credentials belong in environment variables or deployment secrets, never source control.
- Lucid manages connections and pooling. Migrations, models, repositories, Actions and Controllers must not instantiate database clients, create pools or read database credentials directly. No custom DatabaseManager or ConnectionFactory.
- Use least privilege and isolated test databases. The proposed public/mastra schema split requires verification; otherwise use separate databases. Mastra storage configuration belongs in its infrastructure composition boundary, not Gateway migrations.

## Migration Commands
Run native Ace commands from `apps/backend`:

```bash
node ace make:migration projects
node ace migration:status
node ace migration:run
node ace migration:rollback
```

Use the generator to create migration files; preserve its naming and timestamp conventions. Edit the generated file, not the generator. Run and rollback only against the intended environment and with appropriate authorization; rollback can destroy data. Never run migrations from application request handlers or Actions.

## Migration Rules
- Lucid owns Gateway migrations in `apps/backend/database/migrations/`.
- Use native BaseSchema and Schema Builder. The migration runner supplies the configured connection automatically; no connection setup or environment reads inside migration files.
- Each migration defines a cohesive schema change in up() and its corresponding down() where safely reversible. Document irreversible changes and recovery requirements.
- Define foreign keys, unique constraints, indexes and nullability according to the approved schema. Preserve tenant isolation and referential integrity.
- Do not edit migrations already applied in shared environments; generate a new corrective migration.
- Verify migration status, application and rollback in an isolated database before acceptance. Never use destructive reset commands against shared or production data.

Illustrative generated migration body (not an approved project schema):

```ts
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'projects'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('name', 100).notNullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
```

## ORM Rules
Use Lucid ORM and its Schema Builder for migrations, models, relationships and queries. Repositories own persistence; search repositories own filtered reads and pagination. Prefer ORM/query builder over raw SQL; raw SQL requires documented technical justification and parameter binding. No SQL concatenation or direct persistence in Actions or Controllers. Tables and columns use snake_case; TypeScript model attributes and DTO fields use camelCase. Keep native Lucid naming strategy. Enforce trusted project scope where applicable.

## Transaction Rules
Use native Lucid transactions through infrastructure, with the existing configured connection. The coordinating use case owns the atomicity policy; participating repositories must share the same transaction context and must not independently commit atomic work. External integration contracts remain ORM-neutral. Concrete same-module Action signatures may use Lucid model/type references (type-only); this does not permit runtime ORM access or persistence in Application. Do not open separate connections for each repository operation. Verify rollback and atomicity with isolated PostgreSQL tests. See [dependency rules](DEPENDENCY_RULES.md) and [repository](artifacts/infrastructure/REPOSITORY.md).

Examples describe target architecture, not authorization to implement or evidence of tested code. Verify native APIs and commands against the installed version before implementation.
