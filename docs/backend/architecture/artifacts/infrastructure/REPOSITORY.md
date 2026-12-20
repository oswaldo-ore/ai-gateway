# REPOSITORY

## Quick Contract
- Responsibility: Lucid persistence; project scope; executed model/collection/array/paginator or neutral results; shared transaction connection.
- Location: `apps/backend/src/modules/{module}/infrastructure/repositories`.
- Naming: `project.repository.ts` / `ProjectRepository`.
- Testing: verify actual persistence through Feature tests of the consuming use case; no standalone Repository specs.

## Responsibility
Own persistence operations through Lucid. Enforce trusted project scope and participate in the coordinating use case's transaction. Return executed Lucid models, arrays, collections, paginators or explicit neutral typed results; never let an unexecuted query builder escape.

## Location
`apps/backend/src/modules/{module}/infrastructure/repositories`.

## Naming Convention
- File: `{singular_entity}.repository.ts` / `{resource}_search.repository.ts` for filtered search.
- Export: PascalCase singular entity name plus `Repository`, or `{Resource}SearchRepository`.

## Dependencies
Follow [dependency rules](../../DEPENDENCY_RULES.md) and [DI](../../DEPENDENCY_INJECTION.md).

## Rules
Repository methods expose concrete typed methods with explicit input and output types; no any or unknown placeholders or unsafe casts. Use camelCase for TypeScript properties and DTO fields; database tables and columns remain snake_case as defined in [DATABASE](../../DATABASE.md).

Keep create/update/delete and direct identity lookup in the ordinary repository. Filtered listing, sorting and optional pagination belong to a dedicated [SEARCH_REPOSITORY](SEARCH_REPOSITORY.md), not a generic CRUD base. Both use explicit typed methods and preserve trusted scope.

For the MVP, inject concrete repositories (including search repositories) directly into Actions using native Adonis DI. Do not create repository interfaces, abstract repository contracts or bindings solely for persistence. This is an explicit same-module Application-to-Infrastructure dependency exception; Actions may reference returned models in types only, not perform ORM operations. Keep the shared abstract SearchRepository for implementation reuse. External integration contracts remain ORM-neutral.

### Atomic persistence

- A repository can perform several SQL steps within one bounded persistence operation to preserve an invariant. It owns locking, scoped queries, conditional updates, and concurrency checks. Do not split a locked read and its conditional write into independently committed calls.
- Return the facts the Action needs to decide what to do and apply only the persistence transition it selects. The repository can enforce legal state transitions and data integrity; it does not choose the outcome for an ineligible operation, a provider response, or a use-case error.
- A repository may open a native transaction for its own atomic persistence operation or supply narrowly scoped operations bound to a native transaction for the coordinating Action. When it receives an existing transaction context, it uses that context without opening or committing an independent transaction. See [DATABASE](../../DATABASE.md#transaction-rules).

## Forbidden
Do not violate the layer boundary or bypass trusted identity, validation and authorization. Do not expose unexecuted Lucid builders. Application code may import Lucid model/type references using type-only imports, but must not use runtime model methods, queries, SQL, or persistence operations (`save`, `update`, `delete`). Persistence operations remain in repositories, not Services or Helpers. External/SDK ports remain ORM-neutral. See [SERVICE](../application/SERVICE.md) and [HELPER](../application/HELPER.md).
When required for a cohesive, reusable application capability, a repository may call a narrowly scoped Application Service. Do not make the repository the workflow coordinator: the Action retains authorization/use-case sequencing and transaction ownership, and the repository must participate in the transaction context supplied by that use case without independently committing atomic work. Avoid runtime cycles.

## Example
Illustrative target code; not an existing feature. CreateProject is administrative and requires authorized routes and migrations.

```ts
import Project from '../models/project.model.js'
import type { CreateProjectDto } from '../../application/dtos/create_project.dto.js'
import type { ProjectDto } from '../../application/dtos/project.dto.js'

export class ProjectRepository {
  async create(dto: CreateProjectDto): Promise<Project> {
    const row = await Project.create({ name: dto.name })
    return row
  }
}
```

This is an illustrative repository signature returning an executed Lucid model. A repository may instead explicitly map to a concrete neutral result.

## Anti-pattern

```ts
return Project.all() // unbounded, unscoped
```

## Testing
Use the consuming use-case Feature tests with isolated PostgreSQL; see [Testing Strategy](../../TESTING_STRATEGY.md#mvp-testing-policy). See [TEST](../testing/TEST.md) for Japa examples. Verify installed APIs before implementation.
