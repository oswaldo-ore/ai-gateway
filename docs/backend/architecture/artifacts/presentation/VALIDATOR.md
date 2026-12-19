# VALIDATOR

## Quick Contract
- Responsibility: VineJS transport validation; no business authorization.
- Location: apps/backend/app/validators
- Naming: project.ts / createProjectValidator

## Responsibility
VineJS transport validation; no business authorization.

## Location
`apps/backend/app/validators`

## Naming Convention
project.ts / createProjectValidator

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
export const createProjectValidator = vine.create({
  name: vine.string().trim().minLength(1).maxLength(100),
})
```

## Anti-pattern

```ts
const input = request.all() // bypass validation
```

## Testing
Test empty, oversized and valid names.
See [TEST](../testing/TEST.md) for executable-style Japa examples. Verify installed APIs before implementation.

## Naming rule
Use camelCase for owned TypeScript data fields and API keys. Database tables and columns remain snake_case. Preserve external SDK/protocol keys and map explicitly. See [naming conventions](../../NAMING_CONVENTIONS.md).

## Transport boundary
HTTP validators handle transport-specific requirements (headers, query parameters, envelope or route shape). Reuse application schemas when appropriate; never duplicate their rules or validate the same payload twice unnecessarily. If an Action owns runtime validation, map input without unsafe casts and let the Action validate it; use unknown at untrusted boundaries where necessary. Translate validation failures into appropriate HTTP responses. No pass-through validator file is required. See [APPLICATION_VALIDATOR](../application/APPLICATION_VALIDATOR.md).
