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
import { ProcessMessageDto } from '../../src/modules/messaging/application/dtos/process_message_dto.js'
import { ProcessMessageAction } from '../../src/modules/messaging/application/actions/process_message_action.js'
export class ProcessMessageJob {
  constructor(private readonly action: ProcessMessageAction) {}
  async handle(payload: unknown): Promise<void> {
    await this.action.execute(await ProcessMessageDto.from(payload))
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

One Job per responsibility. Payload DTO and concrete Action live in separate application files; no inline contract for the Action. Serialized payloads are untrusted at ingress; reconstruct validated DTO instances through from(). The raw queue boundary may accept unknown, never the Action. Queue-specific binding remains deferred.
