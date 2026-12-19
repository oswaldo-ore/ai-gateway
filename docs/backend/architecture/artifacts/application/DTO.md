# DTO

## Quick Contract
- Responsibility: Readonly neutral data; explicit mapping; no transport types.
- Location: apps/backend/src/modules/{module}/application/dtos
- Naming: create_project_dto.ts / CreateProjectDto

## Responsibility
Readonly neutral data; explicit mapping; no transport types.

## Location
`apps/backend/src/modules/{module}/application/dtos`

## Naming Convention
create_project_dto.ts / CreateProjectDto

## Dependencies
Follow [dependency rules](../../DEPENDENCY_RULES.md) and [DI](../../DEPENDENCY_INJECTION.md).

## Rules
Readonly neutral data; explicit mapping; no transport types.

## Forbidden
Do not violate the layer boundary or bypass trusted identity, validation and authorization.

## Example
Illustrative target code; not an existing feature. CreateProject is administrative and requires authorized routes and migrations.

```ts
import type { Infer } from '@vinejs/vine/types'
import type { createProjectValidator } from '../validators/create_project_validator.js'
export type CreateProjectDto = Readonly<Infer<typeof createProjectValidator>>
```

`project_dto.ts` (separate file):
```ts
export type ProjectDto = Readonly<{ id: number; name: string }>
```

## Anti-pattern

```ts
type CreateProjectDto = HttpContext
```

## Testing
Cover meaningful mapping and optional fields through existing Unit or Feature tests; no standalone DTO tests required.
See [TEST](../testing/TEST.md) for executable-style Japa examples. Verify installed APIs before implementation.

## Naming rule
Use camelCase for owned TypeScript data fields and API keys. Database tables and columns remain snake_case. Preserve external SDK/protocol keys and map explicitly. See [naming conventions](../../NAMING_CONVENTIONS.md).

## Mandatory DTO contract
Use exported type aliases with Readonly and camelCase fields. Input DTOs with application schemas derive their types via VineJS Infer; internal and output DTOs use explicit field types. Separate input/output when responsibilities differ. Readonly is shallow and compile-time only; use readonly nested types where needed. No any, BaseDto, decorators, framework/ORM/provider SDK types, executable validation, database access, automatic mass assignment or generic from() factories. Controllers map transport input explicitly; application schemas validate use-case inputs; trusted identity comes from authenticated context, not request fields. Repositories return neutral DTOs, never Lucid models.

```ts
export type CreateChannelAccountDto = Readonly<{
  projectId: string
  providerId: string
  instanceName: string
}>
```

`channel_account_dto.ts` (separate file):
```ts
export type ChannelAccountDto = Readonly<{
  id: string
  projectId: string
  providerId: string
  instanceName: string
}>
```

```ts
// Explicit mapping after validation and authentication
const dto: CreateChannelAccountDto = {
  projectId: trustedProjectId,
  providerId: input.providerId,
  instanceName: input.instanceName,
}
```
The example assumes trustedProjectId has already been resolved. It is not an approved feature implementation.

## Schema-derived input DTO
```ts
import type { Infer } from '@vinejs/vine/types'
import type { createProjectValidator } from '../validators/create_project_validator.js'
export type CreateProjectDto = Readonly<Infer<typeof createProjectValidator>>
```
The inferred type is not proof of runtime validation. Never cast untrusted input to bypass validation. Keep trusted identity separate from user-controlled fields. See [APPLICATION_VALIDATOR](APPLICATION_VALIDATOR.md).

Each independent input, output or internal DTO MUST have its own file. Never declare DTOs inside Actions, Jobs, Controllers or repositories. The schema-derived DTO has no executable validation.

DTO fields and public contracts must have concrete types. No any, unknown, object or untyped dictionaries as placeholders. Use explicit unions or structured types for supported variants. Do not cast raw external data into DTOs.
