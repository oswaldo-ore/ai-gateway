# APPLICATION VALIDATOR

## Quick Contract
- Responsibility: runtime validation and normalization of use-case input, independent of transport.
- Location: `apps/backend/src/modules/{module}/application/validators`.
- Naming: `create_project_validator.ts` / `createProjectValidator`.

## Rules
Use standalone VineJS, one independent schema per validated input DTO. Define normalization and custom field messages here. DTO.from() executes the schema once and uses its normalized result. No HTTP context, database access, authorization, business invariants or provider SDKs. No duplicate schema execution in Actions or transport adapters. Domain stays library-free. Keep authenticated identity separate from untrusted fields.

## Example
Illustrative, not compiled or an approved feature.
```ts
import vine from '@vinejs/vine'
export const createProjectValidator = vine.create({
  name: vine.string().trim().minLength(1).maxLength(100),
})
createProjectValidator.messagesProvider = new vine.SimpleMessagesProvider({
  'name.required': 'Project name is required.',
  'name.minLength': 'Project name must not be empty.',
  'name.maxLength': 'Project name must not exceed 100 characters.',
})
```
See [DTO](DTO.md) for factory execution and [ACTION](ACTION.md) for use-case responsibilities. Use Unit tests for meaningful validation failures and Feature tests for transport behavior. No separate trivial schema tests required.

Each independent schema MUST reside in its own `{operation}_{resource}_validator.ts` file. DTO factories import the schema as a runtime value. Never declare schemas in DTOs or Actions. Validate once at the owning boundary; use the normalized result, not the original input.
