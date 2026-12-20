# F01 — PROJECTS
Stage 1 — controlled functional MVP
## Objective and observable result
Dos proyectos independientes administrables. Initial state: previous phase F00 accepted. Prerequisite: F00-06. Scope is only the tasks below; later stages excluded. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS, docs/backend/architecture/NAMING_CONVENTIONS.md, DEPENDENCY_RULES.md, TESTING_STRATEGY.md and artifact Quick Contracts relevant to listed files. All new paths proposed; existing config paths verified. No code in planning PR.
## Tasks

Execution authorized for F01-01–05 on `feature/mvp-stage-01`: direct implementation and verification in `apps/backend`, two Sol Low implementers, Sol Medium orchestrator, one cumulative delivery commit and PR update after full acceptance.

### F01-01 — Bootstrap administrador
- [x] Accepted by orchestrator
**Contract:** Provision users from the local console with `node ace admin:create <email>`, a masked password and its confirmation. Normalize the email, reject duplicates without replacing the account, and use the native User hash hook. Browser routes are `GET/POST /admin/login`, `GET /admin`, and `POST /admin/logout`, using the `web` guard, a server-side store and Shield CSRF. Keep the existing admin API distinct from browser auth and project credentials.
**Depends on:** F00-06. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/start/routes.ts`
- `apps/backend/app/controllers/new_account_controller.ts`
- `apps/backend/commands/create_admin.ts`
- `apps/backend/config/auth.ts`
- Minimal Inertia login page and frontend entry/config files at the exact paths established by the verified Adonis/Inertia adapter; no separate frontend workspace.
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** REUSE — starter admin auth; verify auth 10.1.1 guard and Ace bootstrap. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
**Technical contract:** Reuse native users/tokens; disable public signup; CLI creates admin via native hashing; implement the standalone Inertia login page and native server-side session login/logout; verify authorization and CSRF. The login page is intentionally separate from the authenticated dashboard shell.
**Ordered contract integration:**
- [x] Implement or verify: Reuse native users/tokens.
- [x] Apply and verify: disable public signup.
- [x] Apply and verify: CLI creates admin via native hashing.
- [x] Apply and verify: verify login/logout and authorization.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Anonymous signup cannot grant admin; invalid token 401. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Checkpoint:** accepted. Native Ace, web session and Shield, client-rendered Inertia and authenticated redirects verified; see HISTORY.

### F01-02 — DTO y búsqueda con primer consumidor
- [x] Accepted by orchestrator (shared contracts; project consumer in F01-03/04)
**Contract:** D03 uses the owner-approved, per-DTO `identity` symbol to distinguish identical shapes. The shared contracts verify native grouping, stable sort, pagination, unpaginated bounds and validation. The Inertia administration does not consume a Tuyau REST contract; verify its request handling and validation errors through web Feature tests. Tuyau request inference from `DTO.from()` is unavailable in the locked scanner; use the native request metadata hook for a REST consumer only where needed.
**Depends on:** F01-01. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/src/shared/application/dtos/build.ts`
- `apps/backend/src/shared/application/dtos/dto_of.ts`
- `apps/backend/src/shared/application/dtos/search_result.dto.ts`
- `apps/backend/src/shared/infrastructure/repositories/search.repository.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — Vine 4.4.0 compile/inference and Lucid pagination; retain approved DTO/Search contracts. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
**Technical contract:** Verify DTO and SEARCH_REPOSITORY gates; implement only shared behavior needed for projects; test distinct brands, normalization, custom messages, scope, stable order, overflow.
**Ordered contract integration:**
- [x] Implement or verify: Verify DTO and SEARCH_REPOSITORY gates.
- [x] Apply and verify: implement only shared behavior needed for projects.
- [x] Apply and verify: test distinct brands, normalization, custom messages, scope, stable order, overflow.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** No unsafe casts; no feature adoption before proof. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Checkpoint:** accepted; native typecheck and Japa verification in HISTORY. Next: project persistence and its first search consumer.

### F01-03 — Persistencia proyectos y configuración
- [x] Accepted by orchestrator
**Executability: READY after F01-02 acceptance.** Initial F01 implementation created one logical agent configuration per project with `agent_name`, `system_prompt` and `model`. The owner subsequently approved the F04 configuration contract: `agent_name` and `system_prompt` remain project-configurable; `provider` is an internal enum automatically defaulted to `GEMINI`; model selection is Gateway-global and is not a ProjectConfig field. F04-02 owns the migration/backfill and removal of model from project forms/DTOs. No separate agent, prompt or prompt-version tables. `login_url` is not part of project configuration: OAuth authorization discovery and redirect details belong to F07 and the MCP authorization server. Define concrete repository signatures and one shared Lucid transaction for project + initial config creation; no partial project may remain if config creation fails.
**Depends on:** F01-02. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/database/migrations/ — Ace-generated only: projects/project_configs (see DATA_MODEL)`
- `apps/backend/src/modules/projects/infrastructure/models/project.model.ts`
- `apps/backend/src/modules/projects/infrastructure/repositories/project.repository.ts`
- `apps/backend/src/modules/projects/infrastructure/models/project_config.model.ts`
- `apps/backend/src/modules/projects/infrastructure/repositories/project_config.repository.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — Lucid schema, constraints and transactions. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [x] Run project migrations and persistence Feature tests against container PostgreSQL; recreate backend and verify project/config rows.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** F01 baseline created ProjectConfig with `agent_name`, `system_prompt` and `model`. F04-02 supersedes that initial model contract: ProjectConfig will persist `agent_name`, `system_prompt` and hidden `provider=GEMINI`; Gateway owns model resolution. F04-02 handles the migration and form/DTO cleanup without changing Project CRUD ownership.
**Ordered contract integration:**
- [x] Implement or verify: Create migrations from DATA_MODEL.
- [x] Apply and verify: implement native models and concrete repositories.
- [x] Apply and verify: atomic create project/config.
- [x] Apply and verify: config revision.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Rollback on partial failure; unique config; no delete. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Checkpoint:** accepted. Verified migrations, transaction boundaries, revision increments and persistence after Compose recreation; see HISTORY.

### F01-04 — Dashboard administrativo de proyectos
- [x] Accepted by orchestrator
**Contract:** Adapt the shadcn-admin source layout, tokens and applicable components into the existing Adonis/Inertia workspace. Its MIT notice and upstream file mapping are in `apps/backend/inertia/SHADCN_ADMIN_LICENSE.md`. Inertia owns navigation, the native web guard owns browser authentication, and project Actions own the data flow.
**Depends on:** F01-01 and F01-03; F01-02 is the shared DTO/Search foundation. **Worker:** medium; serial by default. **Allowed scope / artifacts (reserve exact paths after compatibility spike):**
- `apps/backend/start/routes.ts` — web route registration, separate from REST API routes
- `apps/backend/app/controllers/` — web controllers for related admin page actions; exact files reserved before dispatch
- `apps/backend/config/auth.ts` — native web session guard only if required
- The Inertia page directory and frontend entry/config files identified by the verified adapter inside `apps/backend`; do not assume a path or create `apps/frontend`
- Existing project Actions, DTOs and concrete repositories from F01-02/F01-03
- New Actions/DTOs/repositories only when the audit proves a required use case artifact is missing or non-compliant; reserve exact paths and add required tests
- `apps/backend/tests/feature/` — authenticated web workflows and page props
**Minimum scope control:** One administrative presentation layer, not a second business backend. No admin CRUD REST API, separate frontend server, duplicate project business logic, or speculative state-management framework. Project and ProjectConfig are presented together in the single Projects view; their persistence records remain separate. F03 adds only the optional `projects.mcp_endpoint` field. Controllers authorize, map transport input to approved DTOs, invoke one principal Action per use case and render Inertia pages. React pages must not call a duplicate admin REST API.
**Artifact completeness and reuse (mandatory):**
1. Before each vertical slice, audit the required Action, DTO, concrete Repository, model, migration and public page props against normative Quick Contracts and Naming Conventions.
2. Reuse existing compliant artifacts.
3. If a required Action/DTO/repository or other artifact is missing, create it within its owning module and layer, following the normative contract; do not assume F01-03 created every use case artifact.
4. Do not duplicate an existing use case for web presentation. If an existing artifact is non-compliant, report the precise violation and proposed correction to the orchestrator before changing it.
5. Every new Action gets dedicated Unit happy-path and relevant failure/edge coverage. Every integrated web feature gets Feature coverage through the real web route, auth/session, Action and isolated PostgreSQL.
6. Controllers must not contain business logic or access Lucid/models/repositories directly. Actions must not depend on HTTP, Inertia or React. DTOs remain separate from Actions and HTTP validators; no duplicate validation.
7. Inertia props/resources expose only explicit public fields; never expose token plaintext after its one-time issuance response, token hashes, credentials, internal auth/session data or unapproved model fields.
**Native capability / controlled coupling:** RESEARCH — exact Adonis/Inertia adapter and frontend toolchain. D09 approves the direction, not compatibility proof. Verify server-side rendering/page responses, form submission and validation errors, redirects/flash behavior, CSRF, session lifecycle, asset build and Japa tests using version-matched sources and an isolated spike. Use native Adonis web session and keep project API Bearer auth isolated. shadcn/ui components may be selectively added/adapted only after checking compatibility; do not install the entire shadcn-admin dependency tree. If adapter compatibility or license evidence fails, stop and report a minimal alternative; do not silently change stack.
**Incremental Backend–Frontend vertical slices (do not build all backend then all frontend):**
- [x] Dashboard shell: authenticated layout, sidebar and minimal dashboard state; no fictitious metrics or demo content.
- [x] Projects list: search DTO, repository, Action, web controller and React table; verified stable ordering, bounded pagination and project isolation.
- [x] Project creation: modal with project name and initial ProjectConfig fields (`agent_name`, `system_prompt`, `model`); verified atomic project and initial configuration creation. This historical F01 behavior is superseded by the F04-02 contract: no model field in the form; provider is assigned internally as GEMINI.
- [x] Project editing: modal updates Project metadata and ProjectConfig together; the two persistence records remain separate.
- [x] Agent configuration is not a separate navigation module; its fields are part of the Project create/edit modal.
- Integration token issuance and security remain in F01-05; no standalone Integration Tokens navigation module is required for this MVP.
**Initial UI baseline:** Standalone login page from F01-01. After login, the sidebar contains only the Projects module initially. Projects is one view that lists projects and manages Project + ProjectConfig together. Create and edit are modals; do not add separate Project detail/configuration screens. F03 adds an optional MCP endpoint input to both modals, not an MCP module or navigation entry. The WhatsApp module is added separately by F02-07 after the account-listing contract is ready. Do not show Dashboard, Agent Configuration or Integration Tokens as separate navigation entries in this MVP. No preloaded template demo pages, fake data, analytics, reports, notifications, charts, conversations, Evolution QR or OAuth screens. Use shadcn-admin only for selected visual patterns/layout and shadcn/ui for compatible reusable primitives (e.g. Button, Input, Card, Table, Dialog, Dropdown, Select, Sidebar, Sonner); add only components actually used. Keep accessible keyboard behavior and responsive layout; theme support only if already available without unnecessary dependencies.
**Tests and acceptance:** Anonymous dashboard routes redirect to login; authenticated admin can access only F01 screens; logout invalidates session; CSRF is enforced; validation errors render; list/create/read/update flows work through Inertia and real Actions; no cross-project leakage; no secret/hash in page props or HTML. Unit tests for each new Action; Feature tests for each integrated web flow against isolated PostgreSQL. Run backend typecheck/build/Japa and the verified frontend asset build. No live external calls.
**Checkpoint:** accepted. See HISTORY for native toolchain, Feature and browser verification.
 
### F01-05 — Token de integración, administración web y CLI
- [x] Accepted by orchestrator
**Contract:** The credential is `agt_` followed by 32 random bytes encoded as base64url. Store a SHA-256 hex digest with no expiry set. Enforce one unrevoked credential per project. Issue when none exists, rotate atomically, and make repeated revocation safe. The dashboard uses the Inertia response's request-scoped `flash` field for the one-time secret, with `Cache-Control: no-store`; no shared props, session flash or redirects carry the secret. The CLI prints it once to the invoking console. `GET /api/v1/integration/project` derives the project ID from the Bearer credential.
**Depends on:** F01-04. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/database/migrations/ — Ace-generated only: project_tokens (see DATA_MODEL)`
- `apps/backend/src/modules/projects/infrastructure/models/project_token.model.ts`
- `apps/backend/src/modules/projects/infrastructure/repositories/project_token.repository.ts`
- `apps/backend/src/modules/projects/application/actions/issue_project_token.action.ts`
- `apps/backend/src/modules/projects/application/dtos/issue_project_token.dto.ts`
- `apps/backend/tests/unit/projects/issue_project_token.action.spec.ts`
- `apps/backend/src/modules/projects/application/actions/revoke_project_token.action.ts`
- `apps/backend/src/modules/projects/application/dtos/revoke_project_token.dto.ts`
- `apps/backend/tests/unit/projects/revoke_project_token.action.spec.ts`
- `apps/backend/app/controllers/admin_project_tokens.controller.ts` and `project_identity.controller.ts`
- Module Actions and DTOs for provisioning, status and authentication; token issuance/revocation controls embedded in the existing Projects view/modal (no Integration Tokens navigation module) and the integrated Japa Feature.
- `apps/backend/app/middleware/project_auth.middleware.ts`
- `apps/backend/commands/create_project.ts`
- `apps/backend/start/routes.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — auth token provider and Ace; project token semantics separate from admin identity. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [x] Run the compiled `node ace.js project:create` through a terminal in the Compose backend; verify REST from a separate local container using the `ai-gateway` network alias.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Create the project, its initial configuration and the first integration token atomically through the web and CLI entry points. Issue high-entropy tokens without time-based expiry and store only their hashes; rotate and revoke atomically. The administrator manages project tokens from within the Projects view/modal; dashboard and CLI reveal the secret only when issued. Do not add a separate Integration Tokens page or navigation module. Project-to-Gateway REST middleware derives trusted project identity from the Bearer token; no `project_id` trust from request input. Do not create administrative REST endpoints solely for dashboard token management.
**Ordered contract integration:**
- [x] Issue and reveal a high-entropy token once, and persist its digest only.
- [x] Atomically rotate and revoke.
- [x] Issue, rotate and revoke through authenticated dashboard routes.
- [x] Derive the trusted project from the Bearer credential on the integration route.
- [x] Share the provisioning Action between the CLI and the dashboard.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. CONTROLLER: authorize route, validate DTO, invoke one Action, serialize via listed Resource; Feature invalid/unauthorized/success. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic. RESOURCE: native transformer, explicit public fields, omit secrets. MIDDLEWARE: trusted authentication context and rejection before controller; no business logic.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** 401 invalid, 403 inactive, 404 cross-project; no token in logs. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Checkpoint:** accepted. Verified compiled CLI, cold-start Bearer authentication, migration rollback/reapplication and full suite; see HISTORY.

## Phase acceptance and manual verification
Orchestrator reviews each task and phase regression; reproduce observable result above using isolated fixtures, verify negative cases and schema constraints. Real providers only user-authorized. No phase accepted until all task checkboxes and evidence are valid. Rollback own changes only; migrations reverse dependency order in disposable DB. Record blockers in HISTORY.
