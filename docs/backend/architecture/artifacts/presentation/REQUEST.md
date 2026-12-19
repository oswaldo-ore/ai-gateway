# REQUEST (native Vine validator)

## Quick Contract
- Responsibility: VineJS transport validation; no business authorization.
- Location: apps/backend/app/validators
- Naming: update_project.request.ts / UpdateProjectRequest

## Responsibility
VineJS transport validation; no business authorization.

## Location
`apps/backend/app/validators`

## Naming Convention
update_project.request.ts / UpdateProjectRequest

## Dependencies
Follow [dependency rules](../../DEPENDENCY_RULES.md) and [DI](../../DEPENDENCY_INJECTION.md).

## Rules
VineJS transport validation; no business authorization.

## Forbidden
Do not violate the layer boundary or bypass trusted identity, validation and authorization.

## Example
Illustrative target code; not an existing feature. CreateProject is administrative and requires authorized routes and migrations.

```ts
import vine from '@vinejs/vine'
export const UpdateProjectRequest = vine.create({
  params: vine.object({ id: vine.number().positive() }),
})
```

## Anti-pattern

```ts
const input = request.all() // unsafe if passed to persistence without validation
```

## Testing
Cover invalid route parameters through Feature tests.
See [TEST](../testing/TEST.md) for executable-style Japa examples. Verify installed APIs before implementation.

## Naming rule
Use camelCase for owned TypeScript data fields and API keys. Database tables and columns remain snake_case. Preserve external SDK/protocol keys and map explicitly. See [naming conventions](../../NAMING_CONVENTIONS.md).

## Transport boundary
HTTP validators are optional and handle only transport-specific requirements (headers, envelope or route shape). Use native Request and Response. DTO.from() validates application payloads once; do not repeat the same rules or schema in HTTP. Translate validation errors appropriately. No pass-through validator, custom request or context is required. See [DTO](../application/DTO.md).

HTTP-only Request: `update_project.request.ts` / `UpdateProjectRequest`, a native Vine compiled validator export, not a mandatory class. DTO validation remains authoritative.
