# CLIENT

## Quick Contract
- Responsibility: Bounded transport; approved destination; safe credentials.
- Location: `apps/backend/src/modules/{module}/infrastructure/clients`.
- Naming: `health.client.ts` / `HealthClient`.

## Responsibility
Provide bounded transport to an external service. Destination provenance comes from trusted configuration or explicit network policy, never arbitrary user input. Keep mapping into application contracts in an [Adapter](ADAPTER.md); reusable application capabilities belong to an Application [Service](../application/SERVICE.md).

## Location
`apps/backend/src/modules/{module}/infrastructure/clients`.

## Naming Convention
- File: `{service_or_role}.client.ts` using snake_case.
- Export: PascalCase name plus `Client`.

## Rules
- Use explicit typed APIs. Keep provider-specific response values and errors inside Infrastructure; the Adapter maps them to neutral application contracts.
- Preserve external protocol keys; map to internal camelCase fields at the appropriate adapter boundary.
- Never accept an arbitrary user-supplied destination.
- Enforce SSRF policy, DNS pinning where required, bounded timeouts and redirect restrictions.
- Set explicit connection/request timeouts. Retry only when the operation policy permits it and the effect is known safe; do not automatically replay operations with uncertain effects.
- Handle status and errors deliberately at the transport boundary without leaking credentials, sensitive payloads, or raw provider error objects into application contracts.
- Redact credentials and sensitive payloads from logs. Do not implement application workflows/business rules, combine unrelated providers, or act as an Adapter or application Service.
- Depend on a narrow transport capability, not a provider-wide SDK surface.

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
