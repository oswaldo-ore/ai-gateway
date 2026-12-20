# DATABASE

## Database Configuration
- PostgreSQL 17 is the target; PostgreSQL is the configured Gateway database in `apps/backend/config/database.ts`. Confirm the actual deployment server version as an environment/deployment fact rather than assuming it from this target.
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
- Every migration MUST extend Lucid `BaseSchema`. Use native Lucid Schema Builder for each schema operation whenever the compatible installed API supports that operation. This includes tables, columns, indexes, CHECK constraints, foreign keys and defaults. The migration runner supplies the configured connection automatically; no connection setup or environment reads inside migration files.
- Each migration defines a cohesive schema change in up() and its corresponding down() where safely reversible. Document irreversible changes and recovery requirements.
- Define foreign keys, unique constraints, indexes and nullability according to the approved schema. Preserve tenant isolation and referential integrity.
- See [ORM and raw SQL rules](#orm-rules) for native builder precedence and the narrow documented exception.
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
Use Lucid ORM and its Schema Builder for migrations, models, relationships and queries. Repositories own persistence; search repositories own filtered reads and pagination. ORM/query builder operations take precedence over raw SQL/DDL. A predicate/expression passed to a supported native builder method remains a builder operation, not raw DDL. Raw SQL/DDL is allowed only for a proven, documented technical limitation where no compatible native API can express that specific operation; name the limitation and use parameter binding. Never use raw SQL for convenience or concatenate SQL. No direct persistence in Actions or Controllers. Tables and columns use snake_case; TypeScript model attributes and DTO fields use camelCase. Keep native Lucid naming strategy. Enforce trusted project scope where applicable.

## Transaction Rules
Use native Lucid transactions through infrastructure, with the existing configured connection. The coordinating use case owns the atomicity policy. Infrastructure owns opening the transaction, locking, commit and rollback.

- When several operations must form one unit, share the same transaction context across the participating repositories. Each participant uses that context without opening a separate connection or independently committing its work.
- When a decision depends on a locked snapshot, keep the read, decision and selected write within one transaction. Infrastructure can expose narrow persistence operations bound to that transaction; do not use or retain those operations after the transaction completes. Do not hold a row lock while calling an external provider: commit a required reservation first.
- External integration contracts remain ORM-neutral. Concrete same-module Action signatures may use Lucid model/type references (type-only); this does not permit runtime ORM access or persistence in Application.
- Verify rollback, atomicity and concurrent use of the relevant boundary on isolated PostgreSQL. See [dependency rules](DEPENDENCY_RULES.md) and [repository](artifacts/infrastructure/REPOSITORY.md).

Examples describe target architecture, not authorization to implement or evidence of tested code. Before proposing an implementation, verify exact installed and locked versions and the relevant API/signature against installed declarations or version-matched authoritative documentation. Record evidence for any claimed native limitation; documentation in this architecture standard is not compatibility evidence. Do not infer API support or propose raw DDL from an unverified assumption.
