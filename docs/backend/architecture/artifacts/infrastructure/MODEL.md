# MODEL

## Quick Contract
- Location: `apps/backend/src/modules/{module}/infrastructure/models`.
- Naming: `project.model.ts` / `Project`.
- Responsibility: native Lucid persistent entity, columns, relations and ORM configuration.

## Responsibility
A Model represents a persistent entity through native Lucid. It defines its attributes, relations and ORM configuration.

## Location
`apps/backend/src/modules/{module}/infrastructure/models`.

## Naming Convention
- File: `{singular_entity}.model.ts` using snake_case.
- Export: PascalCase singular entity name, for example `Project`.
- Preserve native Lucid-required generated files and imports when the installed version requires them.

## Rules
No separate Entity or duplicate mapper for the MVP. Repositories perform all runtime model and persistence operations. Actions may refer to model types through type-only imports for concrete signatures; this grants no runtime model access. A Resource or Controller may receive an executed model and read only permitted fields for response adaptation; Resources explicitly allowlist public fields. No queries, mutations or lazy loads outside repositories. Framework-required integrations such as auth are explicit exceptions. Use native Lucid schema generation and conventions; do not duplicate generated columns.

## Compatibility
Before adopting module-local model paths, custom filenames, relations or generated schema conventions, follow [FRAMEWORK_COMPATIBILITY](../../FRAMEWORK_COMPATIBILITY.md). Verify the installed Adonis/Lucid version and document any native-required exception. Do not replace framework utilities or claim unverified compatibility.

## Implementation example requirement
Use the native Lucid model and generated schema pattern of the installed version. `project.model.ts` exports default class `Project`; verify the generated schema import and table mapping in the compatibility checkpoint before writing executable code. No custom base model.
