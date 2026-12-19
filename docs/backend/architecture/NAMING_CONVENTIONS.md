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
