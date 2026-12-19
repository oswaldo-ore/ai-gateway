# DEPENDENCY RULES

## Rules
Domain framework-free; application depends on domain, neutral external ports and same-module concrete repositories and may use standalone VineJS for input validation and native Adonis @inject() for dependency injection (explicit exceptions; no Adonis HTTP, ORM, container lookups or provider SDK dependencies); infrastructure implements ports; presentation calls application; providers compose. Project-scoped identity, transactions and idempotency mandatory.

## Example

```ts
// Application allowed
import { inject } from '@adonisjs/core'
import { ProjectRepository } from '../../infrastructure/repositories/project.repository.js'
// Application forbidden (infrastructure only)
import Project from '../models/project.model.js'
```


Examples describe target architecture, not authorization to implement or evidence of tested code.

## Action composition
Actions may depend on other application Actions through constructor injection and native container resolution. Cross-module dependencies must use approved public APIs. No cycles, service locators or generic managers. The coordinating use case owns transaction and sequencing policy; participating operations must share the required transaction context and must not independently commit atomic work. External effects require durable execution and retry controls.

## Typed boundaries
Actions, external integration contracts, repositories, jobs, adapters and clients declare concrete input and output types. No any or unknown as substitutes for known application contracts; no unsafe assertions. Unknown is permitted at genuinely untrusted ingress and the DTO.from() validation factory only; it must not cross into Action or repository APIs. Preserve required external SDK signatures at the adapter boundary only.

## MVP exception
For the MVP, inject concrete repositories (including search repositories) directly into Actions using native Adonis DI. Do not create repository interfaces, abstract repository contracts or bindings solely for persistence. This is an explicit same-module Application-to-Infrastructure dependency exception; no direct Lucid/model access in Actions. Keep the shared abstract SearchRepository for implementation reuse. External integration contracts remain appropriate for real substitution boundaries.
Repository imports must not introduce runtime cycles; repository DTO imports are type-only. Cross-module access remains through approved public APIs.

## MVP model and naming standard
MVP target: use snake_case functional names with dot artifact suffixes (`create_project.action.ts`, `project.dto.ts`, `project.model.ts`, `project.repository.ts`, `projects.controller.ts`, `update_project.request.ts`, `project.resource.ts`, `process_message.job.ts`). Classes use PascalCase with artifact suffix except Lucid models (`Project`). Models are the persistent entities; no parallel Entity classes or entity mappers. Place models in `apps/backend/src/modules/{module}/infrastructure/models`. Domain is optional for actual pure business rules. Requests are native Vine validators; Resources are native Adonis Transformers, not custom wrappers. Preserve framework-reserved files. Inject concrete same-module repositories; no repository contracts or dedicated bindings. The shared abstract SearchRepository remains.
See the architecture NAMING_CONVENTIONS.md compatibility gate before feature adoption.
