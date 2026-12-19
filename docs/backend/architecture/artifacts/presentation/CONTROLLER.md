# CONTROLLER

## Quick Contract
- Responsibility: One Action per endpoint; validate, map and serialize; route authorization first.
- Location: apps/backend/app/controllers
- Naming: projects.controller.ts / ProjectsController

## Responsibility
One Action per endpoint; validate, map and serialize; route authorization first.

## Location
`apps/backend/app/controllers`

## Naming Convention
projects.controller.ts / ProjectsController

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
import { CreateProjectAction } from '../../src/modules/projects/application/actions/create_project.action.js'
import { CreateProjectDto } from '../../src/modules/projects/application/dtos/create_project.dto.js'
import { SearchProjectsAction } from '../../src/modules/projects/application/actions/search_projects.action.js'
import { SearchProjectsDto } from '../../src/modules/projects/application/dtos/search_projects.dto.js'
import ProjectResource from '#transformers/project.resource'
@inject()
export default class ProjectsController {
  constructor(
    private readonly createAction: CreateProjectAction,
    private readonly searchAction: SearchProjectsAction,
  ) {}
  async store({ request, response }: HttpContext) {
    const dto = await CreateProjectDto.from(request.all())
    const result = await this.createAction.execute(dto)
    return response.created(ProjectResource.transform(result))
  }
  async index({ request }: HttpContext) {
    const dto = await SearchProjectsDto.from(request.qs())
    const result = await this.searchAction.execute(dto)
    return { data: ProjectResource.transform(result.data), metadata: result.metadata }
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
One Controller per resource groups related HTTP endpoints. Each method delegates to one principal Action; orchestration belongs in Actions. Do not declare DTOs, schemas or contracts in controllers. The example assumes authorized routes and DTO-owned runtime validation; do not validate the same name twice. HTTP-only validation is optional and separate.

Use native HttpContext, Request and Response. Pass raw payload to the DTO factory; no custom context, request wrapper, macros or duplicate schema execution. Map trusted identity separately. Preserve HTTP validation error handling and verify Tuyau inference before implementation.
