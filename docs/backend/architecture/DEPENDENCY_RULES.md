# DEPENDENCY RULES

## Rules
Domain framework-free; application depends on neutral ports/domain and may use standalone VineJS for input validation (the explicit validation-library exception; no Adonis HTTP, ORM or provider SDK dependencies); infrastructure implements ports; presentation calls application; providers compose. Project-scoped identity, transactions and idempotency mandatory.

## Example

```ts
// Application allowed
import type { ProjectRepositoryContract } from '../contracts/project_repository_contract.js'
// Application forbidden (infrastructure only)
import Project from '#models/project'
```


Examples describe target architecture, not authorization to implement or evidence of tested code.

## Action composition
Actions may depend on other application Actions through constructor injection and explicit composition-root bindings. Cross-module dependencies must use approved public APIs. No cycles, service locators or generic managers. The coordinating use case owns transaction and sequencing policy; participating operations must share the required transaction context and must not independently commit atomic work. External effects require durable execution and retry controls.
