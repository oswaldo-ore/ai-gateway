# CONTROLLER

## Quick Contract
- Responsibility: One Action per endpoint; validate, map and serialize; route authorization first.
- Location: apps/backend/app/controllers
- Naming: projects_controller.ts / ProjectsController

## Responsibility
One Action per endpoint; validate, map and serialize; route authorization first.

## Location
`apps/backend/app/controllers`

## Naming Convention
projects_controller.ts / ProjectsController

## Dependencies
Follow [dependency rules](../../DEPENDENCY_RULES.md) and [DI](../../DEPENDENCY_INJECTION.md).

## Rules
One Action per endpoint; validate, map and serialize; route authorization first.

## Forbidden
Do not violate the layer boundary or bypass trusted identity, validation and authorization.

## Example
Illustrative target code; not an existing feature. CreateProject is administrative and requires authorized routes and migrations.

```ts
import { inject } from '@adonisjs/core'
import type { HttpContext } from '@adonisjs/core/http'
import { CreateProjectAction } from '../../src/modules/projects/application/actions/create_project_action.js'
import type { CreateProjectDto } from '../../src/modules/projects/application/dtos/create_project_dto.js'
import { ListProjectsAction } from '../../src/modules/projects/application/actions/list_projects_action.js'
import ProjectTransformer from '#transformers/project_transformer'
@inject()
export default class ProjectsController {
  constructor(
    private readonly createAction: CreateProjectAction,
    private readonly listAction: ListProjectsAction,
  ) {}
  async store({ request, response }: HttpContext) {
    const name: unknown = request.input('name')
    if (typeof name !== 'string') {
      return response.unprocessableEntity({ message: 'name must be a string' })
    }
    const dto: CreateProjectDto = { name }
    const result = await this.createAction.execute(dto)
    return response.created(ProjectTransformer.transform(result))
  }
  async index() {
    const projects = await this.listAction.execute()
    return ProjectTransformer.transform(projects)
  }
}
```

## Anti-pattern

```ts
return Project.create(request.all())
```

## Testing
Test authorized creation, invalid input and unauthorized requests.
See [TEST](../testing/TEST.md) for executable-style Japa examples. Verify installed APIs before implementation.

## Naming rule
Use camelCase for owned TypeScript data fields and API keys. Database tables and columns remain snake_case. Preserve external SDK/protocol keys and map explicitly. See [naming conventions](../../NAMING_CONVENTIONS.md).

## Resource grouping
One Controller per resource groups related HTTP endpoints. Each method delegates to one principal Action; orchestration belongs in Actions. Do not declare DTOs, schemas or contracts in controllers. The example assumes authorized routes and Action-owned runtime validation; do not validate the same name twice. HTTP-only validation is optional and separate.

Explicitly narrow untrusted values before mapping typed DTOs. Never use a type assertion to pretend raw input is a DTO. Local boundary narrowing is allowed only until the value has a concrete type; application constraints and normalization remain in the application schema.
