# DIRECTORY STRUCTURE

## Rules
Preserve native Adonis discovery. Modules under src/modules, public-api.ts for cross-module exports, no empty directories. Shared cannot depend on modules.

## Example

```text
apps/backend/
  app/controllers/projects_controller.ts
  app/validators/update_project_request.ts
  app/models/project.ts
  app/transformers/project_transformer.ts
  providers/projects_provider.ts
  src/shared/application/dtos/build.ts
  src/shared/application/dtos/dto_of.ts
  src/shared/application/dtos/search_result_dto.ts
  src/shared/infrastructure/repositories/search_repository.ts
  src/modules/projects/
    application/actions/create_project_action.ts
    application/dtos/create_project_dto.ts
    application/dtos/project_dto.ts
    application/contracts/project_repository_contract.ts
    infrastructure/repositories/project_repository.ts
    application/actions/search_projects_action.ts
    application/dtos/search_projects_dto.ts
    application/contracts/project_search_repository_contract.ts
    infrastructure/repositories/project_search_repository.ts
    public-api.ts
  tests/unit/projects/create_project_action.spec.ts
  tests/feature/projects/create_project.spec.ts
```


Examples describe target architecture, not authorization to implement or evidence of tested code.

## File boundaries
One independent artifact per file: Action, DTO (including its application schema and messages), HTTP request validator, contract, repository, model, transformer and job. Controllers group related resource endpoints, one principal Action per method. Repository/contract methods, private helpers and test scenarios may remain together within their own responsibility. No generic artifact collection files; public-api.ts is an export-only exception. Create files only when needed.
