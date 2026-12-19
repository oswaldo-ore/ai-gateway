# APPLICATION VALIDATOR

## Quick Contract
- Responsibility: runtime validation and normalization of use-case input, independent of transport.
- Location: `apps/backend/src/modules/{module}/application/validators`.
- Naming: `create_project_validator.ts` / `createProjectValidator`.

## Rules
Use standalone VineJS. One schema per use case when runtime validation is needed; infer input DTO types from it. No HTTP context, database access, authorization, business invariants, provider SDKs or base validator abstractions. Domain stays library-free. Actions owning schemas validate before effects and use normalized results. Transport adapters validate only transport-specific requirements; avoid duplicate validation. Do not trust casts or user-supplied identity. Raw external input must be narrowed and explicitly mapped by its transport adapter before calling an Action. Every Action accepts its concrete typed DTO, never unknown or any. Structural narrowing at the boundary is not a second execution of the application schema. Internal typed calls need no speculative schemas.

## Example
Illustrative, not compiled or an approved feature.
```ts
import vine from '@vinejs/vine'
export const createProjectValidator = vine.create({
  name: vine.string().trim().minLength(1).maxLength(100),
})
```
See [DTO](DTO.md) for inferred types and [ACTION](ACTION.md) for execution. Use Unit tests for meaningful validation failures and Feature tests for transport behavior. No separate trivial schema tests required.

Each independent schema MUST reside in its own `{operation}_{resource}_validator.ts` file. DTOs import its type separately. Never declare schemas in DTOs or Actions. Validate once at the owning boundary; use the normalized result, not the original input.
