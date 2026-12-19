# REQUEST (native Vine validator)

## Quick Contract
- Responsibility: VineJS transport validation; no business authorization.
- Location: `apps/backend/app/validators`.
- Naming: `update_project.request.ts` / `UpdateProjectRequest`.

## Responsibility
A Request is an optional native VineJS validator for transport-specific input such as headers, envelopes or route parameters. It does not replace application DTO validation.

## Location
`apps/backend/app/validators`.

## Naming Convention
- File: `{functional_name}.request.ts` using snake_case.
- Export: PascalCase functional name plus `Request`; export the native compiled Vine validator, not an artificial class.

## Rules
HTTP validators handle only transport-specific requirements. Use native Request and Response. DTO.from() validates application payloads once; do not repeat the same rules or schema in HTTP. Translate validation errors appropriately. No pass-through validator, custom request or context is required. See [DTO](../application/DTO.md).

## Forbidden
Do not implement business authorization or duplicate application validation.

## Example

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
Cover invalid route parameters and transport-specific rejection through Feature tests. See [TEST](../testing/TEST.md) for Japa examples. Verify installed APIs before implementation.
