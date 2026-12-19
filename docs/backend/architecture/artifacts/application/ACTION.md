# ACTION

## Quick Contract
- Responsibility: One cohesive use case; one public execute(); constructor-injected ports; no framework or ORM.
- Testing: dedicated Unit spec; happy path and relevant edge/failure cases mandatory.
- Complexity: private methods for internal steps; dedicated Actions for independent responsibilities; review 40/100/200-line thresholds below.
- Location: apps/backend/src/modules/{module}/application/actions
- Naming: create_project_action.ts / CreateProjectAction / execute()

## Responsibility
One use case; constructor-injected ports; no framework or ORM.

## Location
`apps/backend/src/modules/{module}/application/actions`

## Naming Convention
create_project_action.ts / CreateProjectAction / execute()

## Dependencies
Follow [dependency rules](../../DEPENDENCY_RULES.md) and [DI](../../DEPENDENCY_INJECTION.md).

## Rules
One use case; constructor-injected ports; no framework or ORM.

## Forbidden
Do not violate the layer boundary or bypass trusted identity, validation and authorization.

## Example
Illustrative target code; not an existing feature. CreateProject is administrative and requires authorized routes and migrations.

```ts
import type { CreateProjectDto } from '../dtos/create_project_dto.js'
import type { ProjectDto } from '../dtos/project_dto.js'
import type { ProjectRepositoryContract } from '../contracts/project_repository_contract.js'
import { createProjectValidator } from '../validators/create_project_validator.js'
export class CreateProjectAction {
  constructor(private readonly repository: ProjectRepositoryContract) {}
  async execute(dto: CreateProjectDto): Promise<ProjectDto> {
    const data: CreateProjectDto = await createProjectValidator.validate(dto)
    return this.repository.create(data)
  }
}
```

## Anti-pattern

```ts
return Project.create(dto) // forbidden ORM access
```

## Testing
Test with fake repository; assert output and error propagation.
See [TEST](../testing/TEST.md) for executable-style Japa examples. Verify installed APIs before implementation.

## Responsibility and Complexity
- Each Action MUST represent one cohesive application use case, in its own file, with exactly one public execute() method (excluding constructor).
- Keep execute() readable and focused on the use-case flow. Extract cohesive internal steps into descriptive private methods.
- Extract independent application responsibilities into dedicated Actions with explicit typed inputs and outputs and independent tests. A coordinating Action MAY compose these through constructor injection.
- Do not create an Action for every small statement, or hide complexity in generic Services, Helpers or Managers.
- Review execute() exceeding 40 lines and Actions exceeding 100 lines. Actions exceeding 200 lines require decomposition or explicit architectural justification. These are review triggers, not mechanical limits.
- Avoid circular dependencies and unnecessary chains. Preserve authorization, transaction ownership, idempotency, error propagation and recovery when decomposing. Do not split atomic operations into independently committed writes.
- Persistence belongs in repositories; external protocol mechanics belong in adapters/clients.

## Decomposition example
Illustrative application-only composition; not an approved messaging implementation. The steps must enforce trusted identity, durable execution and delivery policies through their own contracts.

```ts
import type { IncomingMessageDto } from '../dtos/incoming_message_dto.js'

// Concrete application Actions, imported from their own files.
import type { ResolveMessageContextAction } from './resolve_message_context_action.js'
import type { ExecuteAgentAction } from './execute_agent_action.js'
import type { QueueReplyAction } from './queue_reply_action.js'

export class ProcessIncomingMessageAction {
  constructor(
    private readonly resolveContext: ResolveMessageContextAction,
    private readonly executeAgent: ExecuteAgentAction,
    private readonly queueReply: QueueReplyAction,
  ) {}

  async execute(dto: IncomingMessageDto): Promise<void> {
    const context = await this.resolveContext.execute(dto)
    const reply = await this.executeAgent.execute({ ...context, messageId: dto.messageId })
    await this.queueReply.execute({ ...context, messageId: dto.messageId, text: reply.text })
  }
}
```

Each independent Action owns its responsibility; the coordinator owns sequencing. Define actual DTOs in their own files. Inject concrete Actions directly; do not create a contract for each Action. Use a separate contract only for a genuine architectural or substitution boundary. Bind runtime dependencies explicitly in providers. QueueReply must use durable idempotency; the example alone does not implement it.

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
Every Action, including simple delegating, extracted and coordinating Actions, MUST have a dedicated Unit spec covering its happy path and relevant edge/failure cases. Test execute() behavior with fake ports, not private methods. Do not invent branches or duplicate assertions for coverage. Existing Action tests must be maintained when behavior changes; minor behavior-preserving edits do not require new tests. Feature coverage is additionally required for new features. See [testing strategy](../../TESTING_STRATEGY.md).

## Input validation
Actions with application input schemas MUST validate before side effects and use the returned normalized data. Standalone VineJS is allowed; HTTP context and ORM remain forbidden. Internal typed inputs without runtime validation needs need no schema. Enforce authorization and use-case invariants independently. Cover relevant invalid input in the Action Unit spec. See [APPLICATION_VALIDATOR](APPLICATION_VALIDATOR.md).

## Mandatory typed signature
Every Action declares explicit input and return types. Use a dedicated DTO for structured input; no input parameter for parameterless use cases. Never use unknown, any, object, Function, or generic dictionaries as substitutes for an Action contract. No unsafe assertions to manufacture DTOs. Runtime validation of a typed DTO remains mandatory when a schema exists. Raw external data must be narrowed and mapped at the transport boundary before calling the Action.
