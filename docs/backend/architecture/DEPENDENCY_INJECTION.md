# DEPENDENCY INJECTION

## Rules
Use native AdonisJS IoC and constructor injection. Decorate container-resolved Actions and other concrete classes with dependencies using @inject() from @adonisjs/core. Let the container resolve concrete dependency chains automatically. Domain remains framework-free; Application permits the DI decorator and standalone VineJS only, not HTTP, ORM or provider SDKs.

Register abstract runtime contracts and dependencies requiring special construction or lifecycle in a module Provider. Do not register each Action manually. One Provider per module when needed, registered in adonisrc.ts; no empty providers, custom containers, service locators or redundant factories.
Native `@inject()` may be used on a concrete Application Service when container resolution is justified and framework compatibility is verified. Helpers are pure and never use DI. Neither permission expands Application's allowed dependencies; see [SERVICE](artifacts/application/SERVICE.md) and [HELPER](artifacts/application/HELPER.md).

## Runtime imports
Use normal value imports for injected classes and abstract runtime tokens; import type is only for type-only annotations such as DTOs. Interfaces cannot serve as runtime injection tokens. Compose concrete Actions directly without redundant contracts.

## Example
```ts
import { inject } from '@adonisjs/core'
import { ProjectRepository } from '../../infrastructure/repositories/project.repository.js'
import type { CreateProjectDto } from '../dtos/create_project.dto.js'
import type { ProjectDto } from '../dtos/project.dto.js'

@inject()
export class CreateProjectAction {
  constructor(private readonly repository: ProjectRepository) {}

  async execute(dto: CreateProjectDto): Promise<ProjectDto> {
    return this.repository.create(dto)
  }
}
```

The container resolves CreateProjectAction and ProjectRepository automatically; no Provider binding is required for this pair. See [PROVIDER](artifacts/infrastructure/PROVIDER.md). Unit tests may instantiate Actions directly with fake dependencies.

Verify decorator metadata, runtime imports, concrete repository resolution and abstract external token binding with the installed TypeScript and Adonis versions; run typecheck and focused Feature coverage. Examples are target design, not tested implementation.

For the MVP, inject concrete repositories (including search repositories) directly into Actions using native Adonis DI. Do not create repository interfaces, abstract repository contracts or bindings solely for persistence. This is an explicit same-module Application-to-Infrastructure dependency exception. Follow [dependency rules](DEPENDENCY_RULES.md): no runtime model imports, queries or persistence operations in Application; type-only model references and executed model results are allowed. External integration contracts remain ORM-neutral.


