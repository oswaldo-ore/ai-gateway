# REPOSITORY

## Quick Contract
- Responsibility: Lucid persistence; project scope; neutral results; shared transaction connection.
- Location: `apps/backend/src/modules/{module}/infrastructure/repositories`.
- Naming: `project.repository.ts` / `ProjectRepository`.
- Testing: verify actual persistence through Feature tests of the consuming use case; no standalone Repository specs.

## Responsibility
Own persistence operations through Lucid. Enforce trusted project scope, return neutral typed data and participate in the coordinating use case's transaction.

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

For the MVP, inject concrete repositories (including search repositories) directly into Actions using native Adonis DI. Do not create repository interfaces, abstract repository contracts or bindings solely for persistence. This is an explicit same-module Application-to-Infrastructure dependency exception; no direct Lucid/model access in Actions. Keep the shared abstract SearchRepository for implementation reuse. External integration contracts remain appropriate for real substitution boundaries.

## Forbidden
Do not violate the layer boundary or bypass trusted identity, validation and authorization. Do not expose Lucid builders, models or paginator instances as application results.

## Example
Illustrative target code; not an existing feature. CreateProject is administrative and requires authorized routes and migrations.

```ts
import Project from '../models/project.model.js'
import type { CreateProjectDto } from '../../application/dtos/create_project.dto.js'
import type { ProjectDto } from '../../application/dtos/project.dto.js'

export class ProjectRepository {
  async create(dto: CreateProjectDto): Promise<ProjectDto> {
    const row = await Project.create({ name: dto.name })
    return { id: row.id, name: row.name }
  }
}
```

## Anti-pattern

```ts
return Project.all() // unbounded, unscoped
```

## Testing
Use the consuming use-case Feature tests with isolated PostgreSQL; see [Testing Strategy](../../TESTING_STRATEGY.md#mvp-testing-policy). See [TEST](../testing/TEST.md) for Japa examples. Verify installed APIs before implementation.
