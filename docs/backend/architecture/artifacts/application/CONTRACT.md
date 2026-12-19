# CONTRACT

## Quick Contract
- Responsibility: Minimal neutral port; abstract class for runtime DI, interface for type-only contracts.
- Location: apps/backend/src/modules/{module}/application/contracts
- Naming: project_repository_contract.ts / ProjectRepositoryContract

## Responsibility
Minimal neutral port; abstract class for runtime DI, interface for type-only contracts.

## Location
`apps/backend/src/modules/{module}/application/contracts`

## Naming Convention
project_repository_contract.ts / ProjectRepositoryContract

## Dependencies
Follow [dependency rules](../../DEPENDENCY_RULES.md) and [DI](../../DEPENDENCY_INJECTION.md).

## Rules
Minimal neutral port; abstract class for runtime DI, interface for type-only contracts.

## Forbidden
Do not violate the layer boundary or bypass trusted identity, validation and authorization.

## Example
Illustrative target code; not an existing feature. CreateProject is administrative and requires authorized routes and migrations.

```ts
import type { CreateProjectDto } from '../dtos/create_project_dto.js'
import type { ProjectDto } from '../dtos/project_dto.js'
export abstract class ProjectRepositoryContract {
  abstract create(dto: CreateProjectDto): Promise<ProjectDto>
}
```

## Anti-pattern

```ts
abstract create(dto: CreateProjectDto): Promise<Project> // ORM leak
```

## Testing
Test adapter conformance and container binding.
See [TEST](../testing/TEST.md) for executable-style Japa examples. Verify installed APIs before implementation.

## MVP contract selection
- Use an abstract class for ports resolved by the container (repositories and external integration boundaries).
- Use an interface for type-only contracts when a meaningful boundary requires one; interfaces are erased at runtime.
- Never duplicate an interface and abstract class for the same port. Do not create contracts for every Action, DTO or helper.
- Prefer the simplest design that preserves dependency boundaries and security.

Declare explicit concrete parameter and return types for every operation. No any, unknown, object or generic dictionaries as substitutes for known contracts. Use dedicated DTOs for structured data.
