# REPOSITORY

## Quick Contract
- Responsibility: Lucid persistence; project scope; neutral results; shared transaction connection.
- Location: apps/backend/src/modules/{module}/infrastructure/repositories
- Naming: project.repository.ts / ProjectRepository
- Testing: verify actual persistence through Feature tests of the consuming use case; no standalone Repository specs.

## Responsibility
Lucid persistence; project scope; neutral results; shared transaction connection.

## Location
`apps/backend/src/modules/{module}/infrastructure/repositories`

## Naming Convention
project.repository.ts / ProjectRepository

## Dependencies
Follow [dependency rules](../../DEPENDENCY_RULES.md) and [DI](../../DEPENDENCY_INJECTION.md).

## Rules
Lucid persistence; project scope; neutral results; shared transaction connection.

## Forbidden
Do not violate the layer boundary or bypass trusted identity, validation and authorization.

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
Use the consuming use-case Feature tests with isolated PostgreSQL; see [Testing Strategy](../../TESTING_STRATEGY.md#mvp-testing-policy).
See [TEST](../testing/TEST.md) for executable-style Japa examples. Verify installed APIs before implementation.

## Naming rule
Use camelCase for owned TypeScript data fields and API keys. Database tables and columns remain snake_case. Preserve external SDK/protocol keys and map explicitly. See [naming conventions](../../NAMING_CONVENTIONS.md).

```ts
const rows = await ChannelAccount.query().where('project_id', projectId)
const account = await ChannelAccount.create({ projectId: dto.projectId, providerId: dto.providerId })
```
Illustrative query fragments. Use Lucid and parameterized query builder; raw SQL requires documented justification and parameter binding.

Repository methods expose concrete typed methods with explicit input and output types; no any or unknown placeholders or unsafe casts.

## Search separation
Keep create/update/delete and direct identity lookup in the ordinary repository. Filtered listing, sorting and optional pagination belong to a dedicated [SEARCH_REPOSITORY](SEARCH_REPOSITORY.md), not a generic CRUD base. Both use explicit typed methods and preserve trusted scope.

For the MVP, inject concrete repositories (including search repositories) directly into Actions using native Adonis DI. Do not create repository interfaces, abstract repository contracts or bindings solely for persistence. This is an explicit same-module Application-to-Infrastructure dependency exception; no direct Lucid/model access in Actions. Keep the shared abstract SearchRepository for implementation reuse. External integration contracts remain appropriate for real substitution boundaries.
