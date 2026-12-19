# ADAPTER

## Quick Contract
- Responsibility: Map SDK results/errors to neutral port; no workflows.
- Location: apps/backend/src/modules/{module}/infrastructure/adapters
- Naming: agent_adapter.ts / AgentAdapter

## Responsibility
Map SDK results/errors to neutral port; no workflows.

## Location
`apps/backend/src/modules/{module}/infrastructure/adapters`

## Naming Convention
agent_adapter.ts / AgentAdapter

## Dependencies
Follow [dependency rules](../../DEPENDENCY_RULES.md) and [DI](../../DEPENDENCY_INJECTION.md).

## Rules
Map SDK results/errors to neutral port; no workflows.

## Forbidden
Do not violate the layer boundary or bypass trusted identity, validation and authorization.

## Example
Illustrative target code; not an existing feature. CreateProject is administrative and requires authorized routes and migrations.

```ts
interface AgentPort { reply(text: string): Promise<{ text: string }> }
interface AgentSdk { generate(text: string): Promise<{ text: string }> }
export class AgentAdapter implements AgentPort {
  constructor(private readonly sdk: AgentSdk) {}
  async reply(text: string) {
    const result = await this.sdk.generate(text)
    return { text: result.text }
  }
}
```

## Anti-pattern

```ts
return rawProviderResponse // SDK leakage
```

## Testing
Fake SDK; assert mapping. Illustrative SDK-neutral interface, not Mastra signature.
See [TEST](../testing/TEST.md) for executable-style Japa examples. Verify installed APIs before implementation.
