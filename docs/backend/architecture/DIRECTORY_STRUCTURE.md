# DIRECTORY STRUCTURE

## Rules
Preserve native Adonis discovery. Modules under src/modules use `api.ts` for cross-module exports. Do not create empty directories. Shared cannot depend on modules.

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
    application/services/request_budget.service.ts
    application/helpers/message_fingerprint.helper.ts
    application/dtos/create_project.dto.ts
    application/dtos/project.dto.ts
    application/types/project_summary.type.ts
    domain/enums/project_status.enum.ts
    infrastructure/models/project.model.ts
    infrastructure/repositories/project.repository.ts
    infrastructure/repositories/project_search.repository.ts
    infrastructure/services/provider_capability.service.ts
    infrastructure/helpers/provider_value.helper.ts
    infrastructure/jobs/process_message.job.ts
    api.ts
  tests/unit/projects/create_project.action.spec.ts
  tests/feature/projects/create_project.spec.ts
```

Examples describe target architecture, not authorization to implement or evidence of tested code.

## File boundaries
One independent artifact per file: Action, Service, reusable Helper class, DTO (including its application schema and messages), HTTP request validator, contract, repository, model, transformer, job and enum. Controllers group related resource endpoints, one principal Action per method. Repository/contract methods, private methods and test scenarios may remain together within their own responsibility. Reusable module-owned types belong under `application/types`; genuinely cross-module neutral types belong under `shared/application/types`. Do not duplicate types inside Actions, Services, Helpers, Controllers or repositories. Native framework-required functions, schemas, and enum namespaces remain with their required owning artifact. No generic artifact collection files; `api.ts` is an export-only exception. Create files only when needed.

Reusable Services belong in module `application/services` (or shared only when genuinely cross-module); reusable Helpers belong in module `application/helpers` (or shared only when genuinely cross-module). Prefer private methods for intrinsic behavior. Do not split code merely to evade artifact responsibilities or complexity review.

Create module Providers and external integration contracts only when needed; concrete repositories need neither a contract nor a binding by default.

Follow each artifact's own specification for its naming and location. Do not maintain a parallel global naming convention.
