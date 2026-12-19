# Backend agent instructions
Read ../../docs/backend/README.md and relevant architecture rules. For each artifact read Quick Contract and Naming Convention first, then Example and detailed rules when implementing. Do not load every document by default. CreateProject is an illustrative reference, not approved implementation. Verify installed APIs and run targeted tests. Use native Adonis @inject() for automatic constructor injection in Actions; bind only abstract contracts or special dependencies in module Providers. Application permits native DI and VineJS, not HTTP or ORM; Domain remains framework-free. PostgreSQL migration is pending.

## Action review
Apply the responsibility and complexity rules in ../../docs/backend/architecture/artifacts/application/ACTION.md before accepting any Action. Review meaningful decomposition and independent tests, not just line counts.

## Test acceptance
Use tests/unit for mandatory Action happy-path and relevant edge/failure tests, and tests/feature for Feature behavior. Do not create a separate integration suite by default. Avoid redundant tests of trivial artifacts or minor behavior-preserving edits. Follow ../../docs/backend/architecture/TESTING_STRATEGY.md.

Enforce one independent artifact per file; Controllers group related resource endpoints and delegate each to one principal Action. Keep DTOs separate from Actions and HTTP validators; declare application schemas and messages inline in their DTO; use application validation once and HTTP request validators only for transport-specific needs. See DIRECTORY_STRUCTURE.md and artifact contracts.

Every Action execute signature uses its concrete DTO (or no parameter) and explicit return type. Repository, Job, Adapter and Contract APIs are explicitly typed. No unknown/any placeholders or unsafe assertions. Raw ingress and DTO.from() may accept unknown for validation. Structured Action inputs use Build.dto({ validator, messages }) and DtoOf, subject to the compatibility gate in DTO.md. The factory validates once using its inline schema; Actions never repeat it. Keep native HTTP context and request.

For search features follow ../../docs/backend/architecture/artifacts/infrastructure/SEARCH_REPOSITORY.md: dedicated search repository, registered typed handlers, stable sorting, trusted scope and bounded results. Use Build.searchDto only after compatibility verification.

## MVP repository policy
For the MVP, inject concrete repositories (including search repositories) directly into Actions using native Adonis DI. Do not create repository interfaces, abstract repository contracts or bindings solely for persistence. This is an explicit same-module Application-to-Infrastructure dependency exception; no direct Lucid/model access in Actions. Keep the shared abstract SearchRepository for implementation reuse. External integration contracts remain appropriate for real substitution boundaries.

## MVP model and naming standard
MVP target: use snake_case functional names with dot artifact suffixes (`create_project.action.ts`, `project.dto.ts`, `project.model.ts`, `project.repository.ts`, `projects.controller.ts`, `update_project.request.ts`, `project.resource.ts`, `process_message.job.ts`). Classes use PascalCase with artifact suffix except Lucid models (`Project`). Models are the persistent entities; no parallel Entity classes or entity mappers. Place models in `apps/backend/src/modules/{module}/infrastructure/models`. Domain is optional for actual pure business rules. Requests are native Vine validators; Resources are native Adonis Transformers, not custom wrappers. Preserve framework-reserved files. Inject concrete same-module repositories; no repository contracts or dedicated bindings. The shared abstract SearchRepository remains.
See the architecture NAMING_CONVENTIONS.md compatibility gate before feature adoption.

## Mandatory compatibility checkpoint
Follow the Agent execution gate in [NAMING_CONVENTIONS](../../docs/backend/architecture/NAMING_CONVENTIONS.md). Do not mark compatibility or documentation consistency complete without evidence.
