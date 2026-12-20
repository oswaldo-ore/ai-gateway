# DEPENDENCY RULES

## Rules
Domain framework-free; application depends on domain, neutral external ports and same-module concrete repositories and may use standalone VineJS for input validation and native Adonis @inject() for dependency injection (explicit exceptions; no Adonis HTTP, runtime ORM access, container lookups or provider SDK dependencies); infrastructure implements ports; presentation calls application; providers compose. Application may use type-only Lucid model/type references for concrete signatures, never runtime model methods, queries, SQL or persistence operations. Project-scoped identity, transactions and idempotency mandatory.
Application Services follow the same Application boundary and do not own use-case orchestration. Helpers are pure and dependency-free; private methods remain preferred for intrinsic behavior. See [SERVICE](artifacts/application/SERVICE.md) and [HELPER](artifacts/application/HELPER.md).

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
Actions, external integration contracts, repositories, jobs, adapters and clients declare concrete input and output types. Every parameterized Action takes a Build.dto/Vine/DtoOf input created once by DTO.from(); parameterless Actions take no input. No repeated Action validation. Action outputs may be concrete models, collections, arrays, paginators, instantiated generics, enums, concrete types, primitives, null/void or explicit unions; output DTOs are optional. No any, unknown, object or untyped generics as substitutes for known contracts; no unsafe assertions. Unknown is permitted at genuinely untrusted ingress and the DTO.from() validation factory only; it must not cross into Action or repository APIs. Preserve required external SDK signatures at the adapter boundary only.

## MVP exception
For the MVP, inject concrete repositories (including search repositories) directly into Actions using native Adonis DI. Do not create repository interfaces, abstract repository contracts or bindings solely for persistence. This is an explicit same-module Application-to-Infrastructure dependency exception. Application must not runtime-import models or perform queries or persistence operations; type-only model references and executed model results are allowed. Keep the shared abstract SearchRepository for implementation reuse. External integration contracts remain ORM-neutral.
Repository imports must not introduce runtime cycles; repository DTO imports are type-only. Cross-module access remains through approved public APIs.
