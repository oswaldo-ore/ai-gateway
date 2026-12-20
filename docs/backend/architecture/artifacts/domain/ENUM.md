# ENUM

## Quick Contract
- Responsibility: Represent a finite, code-owned set of domain values with stable machine values and human-readable labels.
- Location: `apps/backend/src/modules/{module}/domain/enums` for domain vocabulary. A technical enum belongs in the owning module layer's `enums` directory; do not create a Domain layer for transport-only values.
- Naming: `project_status.enum.ts` / `ProjectStatus`.
- Required API: each enum exposes `label(value)` through a same-file TypeScript namespace.

## Responsibility
Use an enum for finite, code-owned business or technical states when appropriate. An Enum defines a closed set of stable values owned by the application. It is not a database lookup table, user-defined option list, provider vocabulary that can evolve independently, or general-purpose constants file. Keep open vocabularies and externally extensible values as open contracts.

## Location
Place the Enum in the module that owns the concept. Domain is optional; do not create a Domain directory solely to hold an enum. Shared enums belong in shared only when ownership is genuinely cross-module.

## Naming Convention
- File: `{functional_name}.enum.ts` using snake_case.
- Export: PascalCase singular concept name, for example `ProjectStatus`.
- Enum members: UPPER_SNAKE_CASE.
- Label function: `label(value: EnumName): string`.
- Keep the enum and its namespace in the same file.

## Required Structure

Every Enum MUST be a string enum and MUST expose its own `label()` function through namespace merging.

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

## Rules
- Every enum member MUST have exactly one human-readable label.
- Type the label map as `Record<EnumName, string>`; adding a member without a label must fail type checking.
- `label()` accepts only the enum type. Do not accept arbitrary strings.
- Machine values are stable API/persistence values. Labels are presentation only.
- Persist and transmit enum values, never labels.
- Validate external input before converting it to an enum. Never cast an untrusted string.
- VineJS validates against the enum itself, for example `vine.enum(ProjectStatus)`.
- Do not duplicate values, labels or option arrays in DTOs, Controllers, Actions, Repositories or UI.
- Do not create an enum for dynamic, user-defined, database-managed or externally extensible values.
- Use string enums only; numeric enums are prohibited.
- Keep namespace functions pure and limited to enum metadata. Do not put workflows, I/O or infrastructure dependencies in them.
- Do not derive labels by transforming machine values.
- If localization is introduced, keep machine values unchanged and resolve labels through the established translation mechanism.

## Optional UI options
Only add an `options()` helper when multiple consumers need it. It MUST derive options from the enum members and `label()`; it must not maintain a second source of truth.

## Anti-pattern

```ts
export enum ProjectStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

// Missing label() and incomplete metadata.

const labels = {
  active: 'Activo',
  inactive: 'Inactivo',
}
```

Also forbidden: persisting `'Activo'`, casting arbitrary strings to `ProjectStatus`, or defining a second options array in a React component.

## Testing
Verify every enum member resolves to its expected label. Type checking must reject a label map that omits a member. Validate accepted and rejected external values at the DTO/ingress boundary. No standalone test file is required for a trivial enum unless behavior or localization logic warrants it.
