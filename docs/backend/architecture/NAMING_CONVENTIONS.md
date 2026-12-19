# NAMING CONVENTIONS

MVP target: use snake_case functional names with dot artifact suffixes (`create_project.action.ts`, `project.dto.ts`, `project.model.ts`, `project.repository.ts`, `projects.controller.ts`, `update_project.request.ts`, `project.resource.ts`, `process_message.job.ts`). Classes use PascalCase with artifact suffix except Lucid models (`Project`). Models are the persistent entities; no parallel Entity classes or entity mappers. Place models in `apps/backend/src/modules/{module}/infrastructure/models`. Domain is optional for actual pure business rules. Requests are native Vine validators; Resources are native Adonis Transformers, not custom wrappers. Preserve framework-reserved files. Inject concrete same-module repositories; no repository contracts or dedicated bindings. The shared abstract SearchRepository remains.

| Artifact | File | Export |
|---|---|---|
| Action | create_project.action.ts | CreateProjectAction |
| DTO | create_project.dto.ts | CreateProjectDto |
| Request | update_project.request.ts | UpdateProjectRequest |
| Resource | project.resource.ts | ProjectResource |
| Model | project.model.ts | Project |
| Repository | project.repository.ts | ProjectRepository |
| Search repository | project_search.repository.ts | ProjectSearchRepository |
| Controller | projects.controller.ts | ProjectsController |
| Job | process_message.job.ts | ProcessMessageJob |
| Provider | ai.provider.ts | AiProvider |
| Middleware | project_auth.middleware.ts | ProjectAuthMiddleware |
| Adapter | gemini.adapter.ts | GeminiAdapter |
| Client | evolution.client.ts | EvolutionClient |
| Contract | agent_provider.contract.ts | AgentProviderContract |
| Unit test | create_project.action.spec.ts | — |
| Feature test | create_project.spec.ts | — |

TypeScript fields camelCase; database identifiers snake_case; preserve external protocol keys. Value objects, shared utilities, public-api.ts, migrations and framework-reserved files are exceptions. No artificial Request class solely for naming.

## Compatibility gate
Before feature adoption, verify with locked Adonis/Lucid/Vine/Tuyau versions: custom filenames and module model imports, Lucid schema generation and relations, auth model configuration, controller/middleware/transformer discovery, route generation and Tuyau inference, native generators or supported configuration, DI and Japa discovery. Run typecheck, build and focused Unit/Feature tests. If a native convention is mandatory, retain it and document the exact exception; do not replace framework utilities. This target is approved but runtime compatibility is not yet verified. Existing starter code is unchanged.

## Agent execution gate — framework compatibility
Before implementing the first feature, the agent MUST inspect package.json, lockfile, adonisrc.ts, tsconfig, package imports, existing starter models, auth configuration and generated route/schema files. Use the locked dependencies, not guessed APIs. Run an isolated minimal proof of concept using the approved dot filenames and module-local Lucid model. Verify native model schema generation, relations, auth model resolution, controller and middleware imports, native Vine Request export, Resource using BaseTransformer, route/Tuyau generation, concrete repository injection and Japa Unit/Feature discovery. Inspect native Ace generator help and supported configuration; do not invent flags or replace native tooling. Run the repository's actual typecheck, build and focused test scripts; record commands, exit codes and results in the implementation plan checkpoint. Preserve existing starter behavior. If a convention fails, identify the exact framework constraint and propose the smallest native-compatible exception; do not silently change architecture or mark the gate complete. If dependencies or runtime are unavailable, report BLOCKED and stop feature adoption. Documentation approval is not runtime verification.

Before closing the documentation task, audit all tracked Markdown standards and examples for old underscore artifact suffixes, app/models as target location, duplicate Entity classes, repository contracts/bindings, incorrect relative imports, Request/Resource naming and test paths. Distinguish current starter paths from target paths. Correct contradictions at their source rather than adding competing rules. Report only findings, fixes and remaining blockers. No feature implementation, main changes or speculative abstractions during documentation-only work.
