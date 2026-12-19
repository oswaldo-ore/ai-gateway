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
    infrastructure/models/project.model.ts
    infrastructure/repositories/project.repository.ts
    application/actions/search_projects.action.ts
    application/dtos/search_projects.dto.ts
    infrastructure/repositories/project_search.repository.ts
    public-api.ts
  tests/unit/projects/create_project.action.spec.ts
  tests/feature/projects/create_project.spec.ts
```


Examples describe target architecture, not authorization to implement or evidence of tested code.

## File boundaries
One independent artifact per file: Action, DTO (including its application schema and messages), HTTP request validator, contract, repository, model, transformer and job. Controllers group related resource endpoints, one principal Action per method. Repository/contract methods, private helpers and test scenarios may remain together within their own responsibility. No generic artifact collection files; public-api.ts is an export-only exception. Create files only when needed.

Create module Providers and external integration contracts only when needed; concrete repositories need neither a contract nor a binding by default.

MVP target: use snake_case functional names with dot artifact suffixes (`create_project.action.ts`, `project.dto.ts`, `project.model.ts`, `project.repository.ts`, `projects.controller.ts`, `update_project.request.ts`, `project.resource.ts`, `process_message.job.ts`). Classes use PascalCase with artifact suffix except Lucid models (`Project`). Models are the persistent entities; no parallel Entity classes or entity mappers. Place models in `apps/backend/src/modules/{module}/infrastructure/models`. Domain is optional for actual pure business rules. Requests are native Vine validators; Resources are native Adonis Transformers, not custom wrappers. Preserve framework-reserved files. Inject concrete same-module repositories; no repository contracts or dedicated bindings. The shared abstract SearchRepository remains.
