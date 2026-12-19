# CONTRACT

## Quick Contract
- Responsibility: Minimal neutral port; abstract class for runtime DI, interface for type-only contracts.
- Location: apps/backend/src/modules/{module}/application/contracts
- Naming: agent_provider_contract.ts / AgentProviderContract

## Responsibility
Minimal neutral port; abstract class for runtime DI, interface for type-only contracts.

## Location
`apps/backend/src/modules/{module}/application/contracts`

## Naming Convention
agent_provider_contract.ts / AgentProviderContract

## Dependencies
Follow [dependency rules](../../DEPENDENCY_RULES.md) and [DI](../../DEPENDENCY_INJECTION.md).

## Rules
Minimal neutral port; abstract class for runtime DI, interface for type-only contracts.

## Forbidden
Do not violate the layer boundary or bypass trusted identity, validation and authorization.

## Example
Illustrative target code; not an existing feature. CreateProject is administrative and requires authorized routes and migrations.

```ts
export abstract class AgentProviderContract {
  abstract reply(text: string): Promise<string>
}
```

## Anti-pattern

```ts
abstract reply(text: string): Promise<ProviderSdkResponse> // SDK leak
```

## Testing
Test adapter conformance and container binding.
See [TEST](../testing/TEST.md) for executable-style Japa examples. Verify installed APIs before implementation.

## MVP contract selection
- Use an abstract class for ports resolved by the container (external integration boundaries with real substitution needs).
- Use an interface for type-only contracts when a meaningful boundary requires one; interfaces are erased at runtime.
- Never duplicate an interface and abstract class for the same port. Do not create contracts for every Action, DTO or helper.
- Prefer the simplest design that preserves dependency boundaries and security.

Declare explicit concrete parameter and return types for every operation. No any, unknown, object or generic dictionaries as substitutes for known contracts. Use dedicated DTOs for structured data.

For the MVP, inject concrete repositories (including search repositories) directly into Actions using native Adonis DI. Do not create repository interfaces, abstract repository contracts or bindings solely for persistence. This is an explicit same-module Application-to-Infrastructure dependency exception; no direct Lucid/model access in Actions. Keep the shared abstract SearchRepository for implementation reuse. External integration contracts remain appropriate for real substitution boundaries.
