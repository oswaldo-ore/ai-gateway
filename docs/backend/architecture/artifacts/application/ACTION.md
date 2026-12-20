# ACTION

## Quick Contract
- Responsibility: One cohesive use case; one public execute(); constructor-injected dependencies; native DI allowed; no HTTP or ORM operations. Type-only model references are allowed; delegate reusable capabilities to a [Service](SERVICE.md) and keep intrinsic steps private.
- Testing: dedicated Unit spec for the happy path, relevant rule/edge/failure cases and input DTO validation; see [Testing Strategy](../../TESTING_STRATEGY.md).
- Complexity: private methods for internal steps; dedicated Actions for independent responsibilities; review 40/100/200-line thresholds below.
- Location: apps/backend/src/modules/{module}/application/actions
- Naming: create_project.action.ts / CreateProjectAction / execute()

## Responsibility
One use case; constructor-injected dependencies; native DI allowed; no HTTP or ORM operations. Type-only Lucid model references may appear in signatures; Actions do not query or mutate persistence.

## Location
`apps/backend/src/modules/{module}/application/actions`

## Naming Convention
create_project.action.ts / CreateProjectAction / execute()

## Dependencies
Follow [dependency rules](../../DEPENDENCY_RULES.md) and [DI](../../DEPENDENCY_INJECTION.md).

## Rules
One use case; constructor-injected dependencies; native DI allowed; no HTTP or ORM operations. Type-only Lucid model references are allowed; persistence remains in repositories.

### Persistence decisions and atomicity

- An Action interprets facts returned by repositories, applies use-case rules, and selects the reads or writes needed to complete the operation. It may coordinate several concrete repositories.
- The Action determines which operations must succeed or roll back together. Infrastructure manages the native transaction. When an application decision requires a locked read, the Action can make that decision through narrowly scoped, transaction-bound persistence operations supplied by infrastructure. See [DATABASE](../../DATABASE.md#transaction-rules) for sharing the same transaction.
- Keep SQL, row locks, ORM calls and transaction lifecycle mechanics out of the Action. When a persisted reservation authorizes an external provider call, make that call after the reservation transaction commits.

## Forbidden
Do not violate the layer boundary or bypass trusted identity, validation and authorization.

## Example
Illustrative target code; not an existing feature. CreateProject is administrative and requires authorized routes and migrations.

```ts
import type { CreateProjectDto } from '../dtos/create_project.dto.js'
import type Project from '../../infrastructure/models/project.model.js'
import { inject } from '@adonisjs/core'
import { ProjectRepository } from '../../infrastructure/repositories/project.repository.js'
@inject()
export class CreateProjectAction {
  constructor(private readonly repository: ProjectRepository) {}
  async execute(dto: CreateProjectDto): Promise<Project> {
    return this.repository.create(dto)
  }
}
```

## Anti-pattern

```ts
return Project.create(dto) // forbidden ORM operation; use the repository
```

## Testing
Test with fake repository; assert output and error propagation.
See [TEST](../testing/TEST.md) for executable-style Japa examples. Verify installed APIs before implementation.

## Responsibility and Complexity
- Each Action MUST represent one cohesive application use case, in its own file, with exactly one public execute() method (excluding constructor).
- Keep execute() readable and focused on the use-case flow. Extract cohesive internal steps into descriptive private methods.
- Extract independent application responsibilities into dedicated Actions with explicit typed inputs and outputs and independent tests. A coordinating Action MAY compose these through constructor injection.
- Do not create an Action for every small statement, or hide complexity in generic Services, Helpers or Managers. A [Service](SERVICE.md) owns a cohesive reusable application capability, not a use case; a [Helper](HELPER.md) is a small pure supporting function. Neither substitutes for this Action.
- Review execute() exceeding 40 lines and Actions exceeding 100 lines. Actions exceeding 200 lines require decomposition or explicit architectural justification. These are review triggers, not mechanical limits.
- Avoid circular dependencies and unnecessary chains. Preserve authorization, transaction ownership, idempotency, error propagation and recovery when decomposing. Do not split atomic operations into independently committed writes.
- Persistence belongs in repositories; external protocol mechanics belong in adapters/clients.

## Decomposition example
A coordinator injects concrete Actions and invokes each with its own validated DTO. Reuse an existing validated value when the contract matches; otherwise construct the target DTO via its from() factory with explicitly mapped fields. Never spread validated DTOs or pass raw object literals to execute(). Preserve transaction ownership and durable idempotency.

## Complexity anti-pattern
```ts
class ProcessIncomingMessageAction {
  async execute(dto: IncomingMessageDto) {
    // Hundreds of lines resolving identity, querying models,
    // managing agent memory, calling MCP and sending HTTP messages.
    await this.genericManager.doEverything(dto)
  }
}
```
Moving the entire operation into a generic manager does not fix responsibility violations.

## Decomposition testing
Test each extracted Action independently; test coordinator order, argument mapping, failure short-circuiting, duplicate delivery and preservation of atomic boundaries. Never count lines alone as proof of compliance.

## Mandatory Unit coverage
Every Action, including simple delegating, extracted and coordinating Actions, MUST have a dedicated Unit spec covering its happy path and relevant edge/failure cases. Test execute() behavior with fake dependencies, not private methods. Do not invent branches or duplicate assertions for coverage. Existing Action tests must be maintained when behavior changes; minor behavior-preserving edits do not require new tests. Feature coverage is additionally required for new features. See [testing strategy](../../TESTING_STRATEGY.md).

## Input validation
The input DTO factory owns schema execution. Actions consume validated DTO values and never repeat VineJS validation. Authorization, business invariants and state-dependent checks remain in Actions. See [DTO](DTO.md).

## Mandatory typed signature
Every Action declares explicit concrete input and return types. Every parameterized Action uses an input DTO declared with `Build.dto({ identity, validator, messages })` and typed with `DtoOf`; callers construct it once through `DTO.from()` before `execute()`. Actions consume the validated value without repeating structural validation. Parameterless use cases have no DTO or input parameter.

Public Action signatures must not declare inline object types or inline structured unions; give structured contracts explicit names in the appropriate [application types](../../DIRECTORY_STRUCTURE.md#file-boundaries) or DTO location. Do not derive public return contracts using `ReturnType`, `Awaited`, or `Extract`. Allowed outputs include direct concrete models (using type-only Lucid references), model collections, arrays, paginators, instantiated generics, enums, concrete named types, primitives, `null`/`void`, and explicit unions of concrete named/allowed types. See [DTO output contracts](DTO.md#output-contracts) for optional output DTO ownership, and [ENUM](../domain/ENUM.md) for finite vocabularies. Never use `unknown`, `any`, `object`, uninstantiated/untyped generics, or unsafe casts as substitutes for known contracts. Trusted identity comes from authenticated context and remains separate; a DTO does not establish trust.

For the MVP, inject concrete repositories (including search repositories) directly into Actions using native Adonis DI. Do not create repository interfaces, abstract repository contracts or bindings solely for persistence. This is an explicit same-module Application-to-Infrastructure dependency exception. Actions may use type-only model references but must not perform ORM operations; external integration contracts remain ORM-neutral. Keep the shared abstract SearchRepository for implementation reuse.
