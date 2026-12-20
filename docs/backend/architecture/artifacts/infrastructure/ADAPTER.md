# ADAPTER

## Quick Contract
- Responsibility: Map SDK results/errors to neutral port; no workflows.
- Location: `apps/backend/src/modules/{module}/infrastructure/adapters`.
- Naming: `agent.adapter.ts` / `AgentAdapter`.

## Responsibility
Map SDK results and errors to a neutral application contract. No workflows or provider-specific types leak into Application.

An Adapter owns integration-boundary mapping, not bounded transport (a [Client](CLIENT.md)), reusable application capabilities (an Application [Service](../application/SERVICE.md)), or reusable infrastructure capability (an [Infrastructure Service](SERVICE.md)). Keep provider types and normalization here; return only the neutral contract.

## Location
`apps/backend/src/modules/{module}/infrastructure/adapters`.

## Naming Convention
- File: `{provider_or_role}.adapter.ts` using snake_case.
- Export: PascalCase name plus `Adapter`.

## Dependencies
Follow [dependency rules](../../DEPENDENCY_RULES.md) and [DI](../../DEPENDENCY_INJECTION.md).

## Rules
- Map SDK results and errors to the neutral application contract.
- Preserve external protocol keys at the integration boundary; map explicitly to internal camelCase fields.
- Validate and normalize provider data before it crosses into Application.
- Keep provider SDK imports and response types inside Infrastructure.
- No workflows, persistence orchestration or business rules.

## Forbidden
Do not return raw provider responses or expose SDK types through application contracts.

## Example
Illustrative target code; not an existing feature. The SDK signature is illustrative, not a Mastra API.

```ts
import { AgentProviderContract } from '../../application/contracts/agent_provider.contract.js'
import type { AgentSdk } from '../clients/agent_sdk.client.js'

export class AgentAdapter extends AgentProviderContract {
  constructor(private readonly sdk: AgentSdk) { super() }

  async reply(text: string): Promise<string> {
    const result = await this.sdk.generate(text)
    return result.text
  }
}
```

## Anti-pattern

```ts
return rawProviderResponse // SDK leakage
```

## Testing
Fake SDK; assert mapping and error translation. See [TEST](../testing/TEST.md) for Japa examples. Verify installed APIs before implementation.
