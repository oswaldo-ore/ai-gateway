# DEPENDENCY RULES

## Rules
Domain framework-free; application depends on neutral ports/domain and may use standalone VineJS for input validation and native Adonis @inject() for dependency injection (explicit exceptions; no Adonis HTTP, ORM, container lookups or provider SDK dependencies); infrastructure implements ports; presentation calls application; providers compose. Project-scoped identity, transactions and idempotency mandatory.

## Example

```ts
// Application allowed
import { inject } from '@adonisjs/core'
import { ProjectRepositoryContract } from '../contracts/project_repository_contract.js'
// Application forbidden (infrastructure only)
import Project from '#models/project'
```


Examples describe target architecture, not authorization to implement or evidence of tested code.

## Action composition
Actions may depend on other application Actions through constructor injection and native container resolution. Cross-module dependencies must use approved public APIs. No cycles, service locators or generic managers. The coordinating use case owns transaction and sequencing policy; participating operations must share the required transaction context and must not independently commit atomic work. External effects require durable execution and retry controls.

## Typed boundaries
Actions, repository contracts, repositories, jobs, adapters and clients declare concrete input and output types. No any or unknown as substitutes for known application contracts; no unsafe assertions. Unknown is permitted at genuinely untrusted ingress and the DTO.from() validation factory only; it must not cross into Action or repository APIs. Preserve required external SDK signatures at the adapter boundary only.
