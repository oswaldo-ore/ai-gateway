# NAMING CONVENTIONS

## Quick Contract
- PostgreSQL tables (plural) and columns: snake_case.
- TypeScript model attributes, DTO fields, validators, transformers, owned API keys, methods and variables: camelCase.
- Classes: PascalCase; constants: UPPER_SNAKE_CASE.
- Files and directories: snake_case, except public-api.ts and framework-required names.
- Preserve native AdonisJS/Lucid conventions and external protocol keys. Map explicitly at boundaries. Do not import Laravel naming conventions into TypeScript.

## Example
| Context | Correct |
|---|---|
| Table | channel_accounts |
| Database column | project_id |
| Lucid attribute | projectId |
| DTO / owned API field | projectId |
| Method | findByProjectId |
| File | create_channel_account_action.ts |

Lucid's default naming strategy maps camelCase attributes to snake_case columns. Do not override it merely to mirror database names. Explicit mapping is reserved for legacy or external contracts. Verify generated model conventions against the installed version.
