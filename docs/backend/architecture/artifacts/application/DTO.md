# DTO

## Quick Contract
- Location: `apps/backend/src/modules/{module}/application/dtos`.
- Naming: `create_project.dto.ts` / `CreateProjectDto`.
- Responsibility: Input contracts validated once at ingress; Internal and Output contracts are explicit readonly data types. The validator is the source of truth for input fields, normalization and messages.
- Testing: cover input validation in the consuming Action's Unit spec; see [Testing Strategy](../../TESTING_STRATEGY.md#validation-coverage).

## Proposed standard — compatibility gate pending

```ts
const identity = Symbol('CreateProjectDto')

export const CreateProjectDto = Build.dto({
  identity,
  validator: {
    name: vine.string().trim().minLength(3).maxLength(100),
    description: vine.string().optional(),
  },
  messages: {
    'name.required': 'El nombre es obligatorio.',
    'name.minLength': 'El nombre es demasiado corto.',
    'name.maxLength': 'El nombre es demasiado largo.',
  },
})

export type CreateProjectDto = DtoOf<typeof CreateProjectDto>
```

Import VineJS and the shared Build and DtoOf utilities using verified project paths. Declare a private `identity` symbol per DTO so identical field shapes still have distinct types. Build.dto compiles the schema once, configures its messages and exposes async from(). Each from call validates once and returns normalized, shallow-readonly data with direct properties (dto.name), not a class instance. DtoOf infers the output. Do not duplicate fields or use a separate validator file for this input DTO. Raw unknown is allowed at from and external ingress only; Action and repository inputs remain concrete. Do not use Partial of output as a substitute for raw input or assume InferInput exists. The private symbol brand rejects accidental raw literal assignment; it is not a security boundary. Explicitly map fields for persistence and serialization; reconstruct serialized data at ingress. Keep trusted identity separate. No unsafe casts, HTTP, ORM operations or provider SDK dependencies.

## Validation rules
The inline VineJS schema is the primary source of fields, inferred types, normalization and custom messages. Build owns schema compilation and validation once per from() call. Reuse the same DTO at HTTP, MCP and Job ingress. Keep HTTP context, database access, authorization, business invariants and provider SDKs out of schemas; Domain remains library-free. HTTP-only validators remain optional independent presentation artifacts. Test meaningful normalization, rejection and custom messages without duplicating assertions.

## Shared utilities
Proposed locations: `apps/backend/src/shared/application/dtos/build.ts` and `dto_of.ts`. Do not introduce an alias until verified/configured. Build is limited to DTO construction, not a generic application service.

## Compatibility gate
Before adopting this standard in feature code, implement a small isolated proof of concept using the repository's locked VineJS and TypeScript versions. Verify schema inference (required/optional fields and normalization), custom messages, exactly one validation per from, direct readonly properties, compile-time rejection of raw literals, native request.all() compatibility, HTTP validation errors and Tuyau inference. Verify distinct DTO contracts where shapes coincide. Run typecheck and focused tests; record evidence. Until this passes, this is an approved design, not a verified implementation. Do not invent library APIs or silently weaken typing to make compilation pass.

## Input contracts
Every parameterized Action uses an Input DTO declared with `Build.dto({ identity, validator, messages })` and typed with `DtoOf`; callers use `DTO.from()` exactly once and Actions do not repeat structural validation. Parameterless Actions need no DTO. Input DTOs own application validation.

## Internal contracts
Internal data contracts under `application/dtos` are explicit `Readonly` TypeScript types. They are not automatically validated.

## Output contracts
Output DTOs are optional. When useful, define a separate-file explicit `Readonly` data type under `application/dtos`; it is not automatically validated and does not create an additional validation boundary. Prefer a suitable concrete model or other concrete output directly; do not create an identical DTO solely to rename it. Ordinary TypeScript types need not be called DTOs. [ACTION](ACTION.md#mandatory-typed-signature) owns public Action signature rules.
DTOs are independent artifacts and remain in their own files; do not define DTO types inside Actions, Services, Helpers, or Controllers. Reuse existing types where contracts match.

```ts
export type ProjectDto = Readonly<{ id: number; name: string }>
```

## Naming Convention
- File: `{functional_name}.dto.ts` using snake_case.
- Export: PascalCase DTO value and type, for example `CreateProjectDto`.
- Fields: camelCase.
- No inline DTO declarations in Actions, Controllers, Jobs or repositories.

## Search input DTOs
Use the proposed Build.searchDto({ identity, validator, sorts, messages }) specialization for resource-specific filters and shared pagination validation. See [SEARCH_REPOSITORY](../infrastructure/SEARCH_REPOSITORY.md) for its input/output contract and compatibility gate. Do not repeat common pagination rules.
