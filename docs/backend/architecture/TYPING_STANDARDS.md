# TYPING STANDARDS

## Purpose

Define one mandatory typing policy for the backend. Types must describe the real contract; do not leave known choices, states, roles, modes or operation kinds as arbitrary strings or broad primitive types.

## Core rules

- Every application contract MUST use explicit, concrete input and output types.
- Do not use `any`, bare `object`, unbounded string dictionaries or unsafe assertions to avoid defining a contract.
- Use `unknown` only at untrusted boundaries (HTTP, environment, provider/webhook payloads, queues and DTO factory input), then validate and narrow it before application use.
- Use literal unions or string enums for finite closed sets. Never use `string` when only a known set of values is valid.
- Do not create enums for values that are dynamic, user-defined, database-managed or externally extensible.
- Prefer the narrowest truthful type. Do not add brands, wrappers or generic abstractions without a demonstrated boundary requirement.
- Keep one source of truth. Do not repeat allowed values in DTOs, Controllers, Actions, Repositories, migrations and UI code.

## Enum contract — mandatory label

Every enum MUST expose its own `label(value)` function through TypeScript namespace merging. No enum may be declared without a label function, including technical/internal enums. Use string enums only; numeric enums are prohibited because of their reverse mappings and ambiguous serialization.

The enum value is the stable machine-readable contract used by persistence, APIs and internal logic. The label is presentation text and MUST NOT be persisted or used as an identifier.

### Required pattern

```ts
export enum ProjectStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
}

export namespace ProjectStatus {
  const labels: Record<ProjectStatus, string> = {
    [ProjectStatus.ACTIVE]: 'Activo',
    [ProjectStatus.INACTIVE]: 'Inactivo',
    [ProjectStatus.SUSPENDED]: 'Suspendido',
  }

  export function label(value: ProjectStatus): string {
    return labels[value]
  }
}
```

Usage:

```ts
ProjectStatus.ACTIVE
ProjectStatus.label(ProjectStatus.ACTIVE) // 'Activo'
```

Rules:
- The namespace MUST have exactly the same name as its enum and live in the same module/file.
- The label map MUST be typed as `Record<EnumName, string>`. Adding an enum member without a label must fail type checking.
- `label()` MUST accept the enum type, not an arbitrary string.
- Labels MUST be human-readable and independent of enum values. Never derive labels by capitalizing, splitting or otherwise transforming the machine value.
- Do not expose or duplicate a second label map elsewhere.
- Do not add business workflows or infrastructure dependencies to enum namespaces. Keep helpers limited to metadata and pure value-related functions.
- If localization is introduced, keep the enum value stable and have `label()` resolve the appropriate translation using the established localization mechanism. Do not encode translated labels into persisted values.

### Select options

When a UI needs options, derive them from the enum and its `label()` function. Do not maintain a separate manually duplicated options list. A module may expose a typed `options()` helper alongside `label()` only when there is a real repeated consumer need; it must derive every option from the enum values and labels.

## Choosing the right representation

| Data | Required representation |
|---|---|
| Closed, code-owned set of states, modes, roles or operation kinds | String enum with mandatory `label()` |
| Small local closed set that is not a reusable domain concept | Literal union may be used; do not create an artificial enum |
| User-defined or database-managed values | Concrete model/DTO type; not enum |
| External provider values | Validate at the adapter boundary; map to an internal enum only when the internal contract is genuinely closed |
| IDs | Exact identifier type used by the model/contract; never an arbitrary enum |
| Optional data | Explicit optional/nullable type matching actual semantics |
| Search/sort keys | Registered literal/enum values; reject unsupported values |

## Validation and persistence

- VineJS schemas MUST validate closed enum values using the enum itself (for example, `vine.enum(ProjectStatus)`).
- Do not maintain a second handwritten list of enum strings in validators.
- Persist and transmit the enum machine value, never its label.
- Database constraints for closed persisted values SHOULD match the application enum where the database schema supports that invariant. Document unavoidable drift.
- Convert external strings into internal enums only after validation; never cast raw strings to enum types.
- API resources may expose both `value` and `label` when the API contract requires presentation metadata. Do not silently replace the stable value with a label.

## File and naming

- Place an enum beside the module/application concept that owns it, following the module directory structure.
- Use a descriptive snake_case filename with the `.enum.ts` suffix (for example, `project_status.enum.ts`).
- Export the enum using PascalCase.
- Keep the enum and its namespace declaration in the same file.
- Do not create a global enum dumping-ground directory. Shared enums are allowed only when the concept is genuinely shared and owned by the shared layer.

## Review checklist

- [ ] Is this a genuinely closed set rather than dynamic data?
- [ ] Is the value represented by a string enum?
- [ ] Does the enum expose `label(value)` through its own namespace?
- [ ] Does the label map use `Record<EnumName, string>`?
- [ ] Do VineJS and database constraints use the same machine values?
- [ ] Are labels kept out of persistence and identifiers?
- [ ] Are duplicate constants, string literals and option arrays removed?
- [ ] Are external values validated before conversion?

