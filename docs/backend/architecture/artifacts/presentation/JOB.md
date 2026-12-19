# JOB

## Quick Contract
- Responsibility: Serializable payload; one Action; durable retry/idempotency in Action.
- Location: apps/backend/app/jobs (target)
- Naming: process_message_job.ts / ProcessMessageJob

## Responsibility
Serializable payload; one Action; durable retry/idempotency in Action.

## Location
`apps/backend/app/jobs (target)`

## Naming Convention
process_message_job.ts / ProcessMessageJob

## Dependencies
Follow [dependency rules](../../DEPENDENCY_RULES.md) and [DI](../../DEPENDENCY_INJECTION.md).

## Rules
Serializable payload; one Action; durable retry/idempotency in Action.

## Forbidden
Do not violate the layer boundary or bypass trusted identity, validation and authorization.

## Example
Illustrative target code; not an existing feature. CreateProject is administrative and requires authorized routes and migrations.

```ts
type Payload = Readonly<{ projectId: string; messageId: string }>
interface ProcessMessage { execute(payload: Payload): Promise<void> }
export class ProcessMessageJob {
  constructor(private readonly action: ProcessMessage) {}
  async handle(payload: Payload) {
    await this.action.execute(payload)
  }
}
```

## Anti-pattern

```ts
await sendExternalMessage(payload) // bypass durable controls
```

## Testing
Deliver duplicate payload; assert one durable effect. Queue binding deferred.
See [TEST](../testing/TEST.md) for executable-style Japa examples. Verify installed APIs before implementation.

## Naming rule
Use camelCase for owned TypeScript data fields and API keys. Database tables and columns remain snake_case. Preserve external SDK/protocol keys and map explicitly. See [naming conventions](../../NAMING_CONVENTIONS.md).
