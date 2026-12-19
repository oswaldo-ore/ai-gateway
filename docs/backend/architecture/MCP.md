# MCP

## Rules
Remote MCP client through Mastra; projects own tools and business authorization. Discover automatically; isolate credentials; enforce SSRF, TLS, timeouts, validation, authorization, confirmation and idempotency; never replay ambiguous writes. Synthetic fixture before real writes.

## Example

```ts
interface McpPort {
  discover(projectId: string): Promise<readonly { name: string; inputSchema: unknown }[]>
  invoke(input: { projectId: string; tool: string; args: Record<string, unknown> }): Promise<unknown>
}
```
SDK-neutral contract, not actual Mastra MCP signature. Trusted context → discovery → validation → authorization → execution → sanitized result.

Examples describe target architecture, not authorization to implement or evidence of tested code.

## Naming rule
Use camelCase for owned TypeScript data fields and API keys. Database tables and columns remain snake_case. Preserve external SDK/protocol keys and map explicitly. See [naming conventions](NAMING_CONVENTIONS.md).
