# VALIDATOR

## Quick Contract
- Responsibility: VineJS transport validation; no business authorization.
- Location: apps/backend/app/validators
- Naming: update_project_request.ts / updateProjectRequest

## Responsibility
VineJS transport validation; no business authorization.

## Location
`apps/backend/app/validators`

## Naming Convention
update_project_request.ts / updateProjectRequest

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
export const updateProjectRequest = vine.create({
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
HTTP validators handle transport-specific requirements (headers, query parameters, envelope or route shape). Reuse application schemas when appropriate; never duplicate their rules or validate the same payload twice unnecessarily. If an Action owns runtime validation, map input without unsafe casts and let the Action validate it; narrow raw transport values and map them into the concrete input DTO without unsafe assertions. Translate validation failures into appropriate HTTP responses. No pass-through validator file is required. See [APPLICATION_VALIDATOR](../application/APPLICATION_VALIDATOR.md).

One HTTP request validator per operation when needed, named `{operation}_{resource}_request.ts`. Do not repeat application field rules. No HTTP validator is needed for a payload validated by its Action unless transport-specific requirements exist.

Raw values may be unknown only locally at an external boundary until narrowed. Never forward unknown or any into an application contract. Transport shape checks must not duplicate application constraints or normalization.
