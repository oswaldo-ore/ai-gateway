# CONTRACT

## Quick Contract
- Responsibility: neutral external integration boundary with a real substitution need.
- Location: `apps/backend/src/modules/{module}/application/contracts`.
- Naming: `agent_provider.contract.ts` / `AgentProviderContract`.

## Rules
Use an abstract class for native runtime DI tokens; use an interface only for meaningful type-only boundaries. Do not duplicate both for the same port. No contracts for persistence repositories, search repositories, Actions, DTOs or helpers merely for consistency or testing. Inject concrete repositories directly. The shared abstract SearchRepository is implementation reuse, not a port.

## Example
Illustrative external AI integration boundary, not an implemented Mastra API.
```ts
export abstract class AgentProviderContract {
  abstract reply(text: string): Promise<string>
}
```

Keep explicit typed inputs and outputs; structured data uses DTOs. No SDK response leakage, unsafe casts or untyped placeholders. Bind runtime tokens only when needed using native Adonis DI. See [PROVIDER](../infrastructure/PROVIDER.md) and [dependency injection](../../DEPENDENCY_INJECTION.md). Test adapter conformance and binding where applicable.
