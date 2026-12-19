# PROVIDER

## Quick Contract
- Responsibility: Composition root; bindings for abstract contracts and special construction; no use-case execution.
- Location: `apps/backend/providers`.
- Naming: `ai.provider.ts` / `AiProvider`.

## Responsibility
Compose runtime dependencies and bind abstract contracts or dependencies requiring special construction/lifecycle. No use-case execution.

## Location
`apps/backend/providers`.

## Naming Convention
- File: `{module_or_capability}.provider.ts` using snake_case.
- Export: PascalCase name plus `Provider`.

## Rules
Use one Provider per module when needed. Register it once in adonisrc.ts. Concrete Actions are resolved automatically via native @inject(); do not bind each Action. For implementations with injected dependencies use native resolver.make rather than manually rebuilding dependency chains. See [DI](../../DEPENDENCY_INJECTION.md).

## Example
Illustrative target code; verify actual constructor, SDK dependency binding and configuration.

```ts
import type { ApplicationService } from '@adonisjs/core/types'
import { AgentProviderContract } from '../src/modules/ai/application/contracts/agent_provider.contract.js'
import { AgentAdapter } from '../src/modules/ai/infrastructure/adapters/agent.adapter.js'

export default class AiProvider {
  constructor(private app: ApplicationService) {}

  register() {
    this.app.container.bind(AgentProviderContract, (resolver) => resolver.make(AgentAdapter))
  }
}
```

## Anti-pattern

```ts
register() { /* never execute a business operation here */ }
```

## Testing
Register provider in adonisrc.ts; test container.make(AgentProviderContract). Concrete persistence repositories and search repositories require no binding by default. See [TEST](../testing/TEST.md).
