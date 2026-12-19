# DIRECTORY STRUCTURE

## Rules
Preserve native Adonis discovery. Modules under src/modules, public-api.ts for cross-module exports, no empty directories. Shared cannot depend on modules.

## Example

```text
apps/backend/
  app/controllers/projects.controller.ts
  app/validators/update_project.request.ts
  app/transformers/project.resource.ts
  src/shared/application/dtos/build.ts
  src/shared/application/dtos/dto_of.ts
  src/shared/application/dtos/search_result.dto.ts
  src/shared/infrastructure/repositories/search.repository.ts
  src/modules/projects/
    application/actions/create_project.action.ts
    application/dtos/create_project.dto.ts
    application/dtos/project.dto.ts
    domain/enums/project_status.enum.ts
    infrastructure/models/project.model.ts
    infrastructure/repositories/project.repository.ts
    infrastructure/repositories/project_search.repository.ts
    infrastructure/jobs/process_message.job.ts
    public-api.ts
  tests/unit/projects/create_project.action.spec.ts
  tests/feature/projects/create_project.spec.ts
```

Examples describe target architecture, not authorization to implement or evidence of tested code.

## File boundaries
One independent artifact per file: Action, DTO (including its application schema and messages), HTTP request validator, contract, repository, model, transformer, job and enum. Controllers group related resource endpoints, one principal Action per method. Repository/contract methods, private helpers and test scenarios may remain together within their own responsibility. No generic artifact collection files; public-api.ts is an export-only exception. Create files only when needed.

Create module Providers and external integration contracts only when needed; concrete repositories need neither a contract nor a binding by default.

Follow each artifact's own specification for its naming and location. Do not maintain a parallel global naming convention.
