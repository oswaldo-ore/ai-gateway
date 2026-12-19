# MODEL

## Quick Contract
- Responsibility: Native Lucid mapping only; no orchestration.
- Location: apps/backend/app/models
- Naming: project.ts / Project

## Responsibility
Native Lucid mapping only; no orchestration.

## Location
`apps/backend/app/models`

## Naming Convention
project.ts / Project

## Dependencies
Follow [dependency rules](../../DEPENDENCY_RULES.md) and [DI](../../DEPENDENCY_INJECTION.md).

## Rules
Native Lucid mapping only; no orchestration.

## Forbidden
Do not violate the layer boundary or bypass trusted identity, validation and authorization.

## Example
Illustrative target code; not an existing feature. CreateProject is administrative and requires authorized routes and migrations.

```ts
import { BaseModel, column } from '@adonisjs/lucid/orm'
export default class Project extends BaseModel {
  @column({ isPrimary: true })
  declare id: number
  @column()
  declare name: string
}
```

## Anti-pattern

```ts
async registerAndSendWhatsApp() {} // use case in model
```

## Testing
Test schema mapping.
See [TEST](../testing/TEST.md) for executable-style Japa examples. Verify installed APIs before implementation.

## Naming rule
Use camelCase for owned TypeScript data fields and API keys. Database tables and columns remain snake_case. Preserve external SDK/protocol keys and map explicitly. See [naming conventions](../../NAMING_CONVENTIONS.md).

```ts
@column()
declare projectId: string // Lucid maps to project_id
```
Do not add custom column or serialization mappings just to force snake_case model attributes. Use the native schema generation approach where applicable.
