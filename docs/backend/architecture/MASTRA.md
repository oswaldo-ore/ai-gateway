# MASTRA

## Rules
Use Mastra for agent execution, multi-step tools and memory; Gemini initial. Scope memory by trusted project and conversation; test isolation, retention and restart. Gateway enforces authorization, confirmation, bounded execution, idempotency and audit independently. Verify workspace dependency ownership.

## Example

```ts
type AgentRequest = Readonly<{ projectId: string; conversationId: string; text: string }>
interface AgentPort {
  reply(input: AgentRequest): Promise<{ text: string }>
}
```
SDK-neutral port only. Verify exact installed Agent, Memory and PostgresStore APIs before implementation.

Examples describe target architecture, not authorization to implement or evidence of tested code.

## Naming rule
Use camelCase for owned TypeScript data fields and API keys. Database tables and columns remain snake_case. Preserve external SDK/protocol keys and map explicitly. See [naming conventions](NAMING_CONVENTIONS.md).
