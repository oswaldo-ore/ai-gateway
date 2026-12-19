# CONTROLLER

## Quick Contract
- Responsibility: Adapt native HTTP context to one principal Action per application operation. Read route params, query and body as needed, build and validate structured input once with `DTO.from()`, and map the result to the HTTP response.
- Boundaries: Protect routes before dispatch. Keep business rules, repository access and coordination, Lucid and transactions out of Controllers. Translate specific exceptions only when the HTTP contract requires it; otherwise let the standard Adonis exception handler handle them.
- Location: apps/backend/app/controllers
- Naming: projects.controller.ts / ProjectsController

## Responsibility
Group related HTTP endpoints by resource. Each method that performs an application operation delegates to one principal [Action](../application/ACTION.md). A method that only renders a page and performs no application operation does not need an Action.

## Location
`apps/backend/app/controllers`

## Naming Convention
projects.controller.ts / ProjectsController

## Dependencies
Use native `HttpContext`, `Request` and `Response`, and constructor-inject Actions with `@inject()`. Follow [dependency rules](../../DEPENDENCY_RULES.md) and [DI](../../DEPENDENCY_INJECTION.md).

## Rules
- Apply route authentication and access control before dispatch where required. Read only the needed route params (`params`), query (`request.qs()`) and body (`request.body()`). Map trusted identity from authenticated context separately from caller-controlled input.
- For structured Action input, map the request data to the input shape and call the [DTO](../application/DTO.md) factory once. The factory owns application schema validation; an optional native [Request](REQUEST.md) validator checks only distinct transport requirements.
- Pass the validated input to the principal Action. Map its result to the endpoint's status, redirect or response body, using a [Resource](RESOURCE.md) to allowlist serialized API output or explicit props for an Inertia page.
- Let exceptions propagate to the standard Adonis exception handler by default. Use a local `try/catch` only when the endpoint's HTTP contract requires translating a specific exception that the handler does not already map. Rethrow unmatched exceptions.

## Forbidden
- Do not implement business rules, use-case authorization or state-dependent checks. Leave application orchestration, repository coordination and transaction ownership to the Action.
- Do not inject or call repositories, access Lucid models or queries, or start or manage database transactions.
- Do not declare DTOs, schema rules or contracts in the Controller, repeat validation, or add custom HTTP context or request wrappers.

## Example
Illustrative HTTP contract. The example assumes protected administrative routes, migrations and the backend's existing `ctx.serialize` helper.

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
  async store(ctx: HttpContext) {
    const dto = await CreateProjectDto.from(ctx.request.body())
    const result = await this.createAction.execute(dto)
    ctx.response.status(201)
    return ctx.serialize(ProjectResource.transform(result))
  }
  async index(ctx: HttpContext) {
    const dto = await SearchProjectsDto.from(ctx.request.qs())
    const result = await this.searchAction.execute(dto)
    return ctx.serialize.withoutWrapping({
      data: ProjectResource.transform([...result.data]),
      metadata: result.metadata,
    })
  }
}
```

## Anti-pattern

```ts
return Project.create(request.all())
```

## Testing
Cover authorized success, invalid input, unauthorized requests and any endpoint-specific exception mapping through Feature tests. See [TEST](../testing/TEST.md) for Japa examples. Verify installed APIs, HTTP validation error handling and Tuyau inference before implementation.

## Naming rule
Use camelCase for owned TypeScript data fields and API keys. Database tables and columns remain snake_case. Preserve external SDK/protocol keys and map explicitly. See [naming conventions](../../NAMING_CONVENTIONS.md).
