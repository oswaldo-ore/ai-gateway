# DIRECTORY STRUCTURE

## Rules
Preserve native Adonis discovery. Modules under src/modules, public-api.ts for cross-module exports, no empty directories. Shared cannot depend on modules.

## Example

```text
apps/backend/
  app/controllers/projects_controller.ts
  app/validators/project.ts
  app/models/project.ts
  app/transformers/project_transformer.ts
  providers/projects_provider.ts
  src/modules/projects/
    application/actions/create_project_action.ts
    application/dtos/create_project_dto.ts
    application/validators/create_project_validator.ts
    application/contracts/project_repository_contract.ts
    infrastructure/repositories/project_repository.ts
    public-api.ts
  tests/unit/create_project_action.spec.ts
  tests/feature/create_project.spec.ts
```


Examples describe target architecture, not authorization to implement or evidence of tested code.
