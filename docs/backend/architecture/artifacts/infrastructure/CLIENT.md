# CLIENT

## Quick Contract
- Responsibility: Bounded transport; approved destination; safe credentials.
- Location: `apps/backend/src/modules/{module}/infrastructure/clients`.
- Naming: `health.client.ts` / `HealthClient`.

## Responsibility
Provide bounded transport to an external service. Enforce approved destinations, timeouts, redirect policy and safe credential handling.

## Location
`apps/backend/src/modules/{module}/infrastructure/clients`.

## Naming Convention
- File: `{service_or_role}.client.ts` using snake_case.
- Export: PascalCase name plus `Client`.

## Rules
- Keep transport and external protocol mechanics in the Client.
- Preserve external protocol keys; map to internal camelCase fields at the appropriate adapter boundary.
- Never accept an arbitrary user-supplied destination.
- Enforce SSRF policy, DNS pinning where required, bounded timeouts and redirect restrictions.
- Redact credentials and sensitive payloads from logs.
- Do not implement application workflows or business rules.

## Example

```ts
export class HealthClient {
  constructor(private readonly transport: (signal: AbortSignal) => Promise<Response>) {}

  async check(): Promise<boolean> {
    return (await this.transport(AbortSignal.timeout(3000))).ok
  }
}
```

## Anti-pattern

```ts
await fetch(userSuppliedUrl)
```

## Testing
Fake transport; test timeout, redirects and errors. Real transport must enforce the configured network policy. See [TEST](../testing/TEST.md) for Japa examples.
