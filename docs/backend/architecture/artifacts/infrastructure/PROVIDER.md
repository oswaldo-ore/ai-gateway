# PROVIDER

## Quick Contract
- Responsibility: Composition root; bindings for abstract contracts and special construction; no use-case execution.
- Location: apps/backend/providers
- Naming: projects_provider.ts / ProjectsProvider

## Responsibility
Composition root; bindings for abstract contracts and special construction; no use-case execution.

## Location
`apps/backend/providers`

## Naming Convention
projects_provider.ts / ProjectsProvider

## Dependencies
Follow [dependency rules](../../DEPENDENCY_RULES.md) and [DI](../../DEPENDENCY_INJECTION.md).

## Rules
Composition root; bindings for abstract contracts and special construction; no use-case execution.

Use one Provider per module when needed. Register it once in adonisrc.ts. Concrete Actions are resolved automatically via native @inject(); do not bind each Action. For implementations with injected dependencies use native resolver.make rather than manually rebuilding dependency chains. See DI rules.

## Forbidden
Do not violate the layer boundary or bypass trusted identity, validation and authorization.

## Example
Illustrative target code; not an existing feature. CreateProject is administrative and requires authorized routes and migrations.

```ts
import type { ApplicationService } from '@adonisjs/core/types'
import { ProjectRepositoryContract } from '../src/modules/projects/application/contracts/project_repository_contract.js'
import { ProjectRepository } from '../src/modules/projects/infrastructure/repositories/project_repository.js'
export default class ProjectsProvider {
  constructor(private app: ApplicationService) {}
  register() {
    this.app.container.bind(ProjectRepositoryContract, () => new ProjectRepository())
  }
}
```

## Anti-pattern

```ts
register() { /* never execute a business operation here */ }
```

## Testing
Register provider in adonisrc.ts; test container.make(CreateProjectAction).
See [TEST](../testing/TEST.md) for executable-style Japa examples. Verify installed APIs before implementation.
