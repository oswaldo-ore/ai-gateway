# MODEL

## Quick Contract
- Location: `apps/backend/src/modules/{module}/infrastructure/models`.
- Naming: `project.model.ts` / `Project`.
- Responsibility: native Lucid persistent entity, columns, relations and ORM configuration.

## Rules
No separate Entity or duplicate mapper for the MVP. Only repositories access persistence models; framework-required integrations such as auth are explicit exceptions. Actions use typed DTOs and concrete repositories, not Lucid models. Use native Lucid schema generation and conventions; do not duplicate generated columns.

## Compatibility
Before feature adoption, verify with locked Adonis/Lucid/Vine/Tuyau versions: custom filenames and module model imports, Lucid schema generation and relations, auth model configuration, controller/middleware/transformer discovery, route generation and Tuyau inference, native generators or supported configuration, DI and Japa discovery. Run typecheck, build and focused Unit/Feature tests. If a native convention is mandatory, retain it and document the exact exception; do not replace framework utilities. This target is approved but runtime compatibility is not yet verified. Existing starter code is unchanged.

## Implementation example requirement
Use the native Lucid model and generated schema pattern of the installed version. `project.model.ts` exports default class `Project`; verify the generated schema import and table mapping in the compatibility checkpoint before writing executable code. No custom base model.
