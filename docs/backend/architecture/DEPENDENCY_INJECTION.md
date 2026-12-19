# DEPENDENCY INJECTION

## Rules
Use native AdonisJS IoC and constructor injection. Decorate container-resolved Actions and other concrete classes with dependencies using @inject() from @adonisjs/core. Let the container resolve concrete dependency chains automatically. Domain remains framework-free; Application permits the DI decorator and standalone VineJS only, not HTTP, ORM or provider SDKs.

Register abstract runtime contracts and dependencies requiring special construction or lifecycle in a module Provider. Do not register each Action manually. One Provider per module when needed, registered in adonisrc.ts; no empty providers, custom containers, service locators or redundant factories.

## Runtime imports
Use normal value imports for injected classes and abstract runtime tokens; import type is only for type-only annotations such as DTOs. Interfaces cannot serve as runtime injection tokens. Compose concrete Actions directly without redundant contracts.

## Example
```ts
import { inject } from '@adonisjs/core'
import { ProjectRepositoryContract } from '../contracts/project_repository_contract.js'
import type { CreateProjectDto } from '../dtos/create_project_dto.js'
import type { ProjectDto } from '../dtos/project_dto.js'

@inject()
export class CreateProjectAction {
  constructor(private readonly repository: ProjectRepositoryContract) {}

  async execute(dto: CreateProjectDto): Promise<ProjectDto> {
    return this.repository.create(dto)
  }
}
```

The Provider binds ProjectRepositoryContract to its implementation; the container resolves CreateProjectAction automatically. See [PROVIDER](artifacts/infrastructure/PROVIDER.md). Unit tests may instantiate Actions directly with fake dependencies.

Verify decorator metadata, runtime imports, abstract token binding and nested resolution with the installed TypeScript and Adonis versions; run typecheck and focused Feature coverage. Examples are target design, not tested implementation.
