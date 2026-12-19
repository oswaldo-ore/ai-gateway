# JOB

## Quick Contract
- Responsibility: Execute a queued unit of work from a validated, explicitly typed payload; support safe retries and duplicate delivery.
- Location: `apps/backend/src/modules/{module}/infrastructure/jobs`.
- Naming: `process_message.job.ts` / `ProcessMessageJob`.
- Testing: cover observable job behavior through the owning use case and worker Feature tests.

## Responsibility
A Job is the queue execution entry point for one cohesive background task. It adapts the queue payload to the application use case and delegates work; it is not a second application service.

## Location
`apps/backend/src/modules/{module}/infrastructure/jobs`.

## Naming Convention
- File: `{functional_name}.job.ts` using snake_case.
- Class: `{FunctionalName}Job` using PascalCase.
- Payload DTO: a separate application DTO when structured input is required.

## Rules
- Declare explicit payload and result types.
- Validate untrusted queue payloads before invoking an Action.
- Delegate application behavior to one principal Action per job operation.
- Make retry and duplicate-delivery behavior explicit; use durable idempotency where repeated execution could duplicate effects.
- Preserve transaction boundaries and recovery semantics.
- Keep queue-library mechanics in the infrastructure job adapter; do not leak queue SDK types into Application contracts.
- Do not put business workflows, HTTP handling, direct provider SDK orchestration or unrelated persistence logic in the Job.
- Do not assume a queue delivery happens exactly once.
- Keep secrets out of payloads and logs; pass stable references to securely stored credentials.

## Example

```ts
export class ProcessMessageJob {
  constructor(private readonly action: ProcessMessageAction) {}

  async handle(payload: ProcessMessageDto): Promise<void> {
    await this.action.execute(payload)
  }
}
```

Illustrative target shape only; adapt the queue lifecycle and handler signature to the installed queue integration.

## Anti-pattern

```ts
async handle(payload: any) {
  await fetch(payload.url)
  await Message.create(payload)
  await provider.send(payload)
}
```

## Testing
Verify payload validation, successful delegation, retryable failure propagation and duplicate-delivery safety where relevant. Use synthetic fixtures and fake external providers; no live provider calls in automated tests.
