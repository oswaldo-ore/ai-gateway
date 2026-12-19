# CLIENT

## Quick Contract
- Responsibility: Bounded transport; approved destination; safe credentials.
- Location: apps/backend/src/modules/{module}/infrastructure/clients
- Naming: health.client.ts / HealthClient

## Responsibility
Bounded transport; approved destination; safe credentials.

## Location
`apps/backend/src/modules/{module}/infrastructure/clients`

## Naming Convention
health.client.ts / HealthClient

## Dependencies
Follow [dependency rules](../../DEPENDENCY_RULES.md) and [DI](../../DEPENDENCY_INJECTION.md).

## Rules
Bounded transport; approved destination; safe credentials.

## Forbidden
Do not violate the layer boundary or bypass trusted identity, validation and authorization.

## Example
Illustrative target code; not an existing feature. CreateProject is administrative and requires authorized routes and migrations.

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
Fake transport; test timeout and errors. Real transport must enforce DNS pinning, SSRF and redirect policy.
See [TEST](../testing/TEST.md) for executable-style Japa examples. Verify installed APIs before implementation.
