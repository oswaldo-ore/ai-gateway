# F01 — PROJECTS
Stage 1 — controlled functional MVP
## Objective and observable result
Dos proyectos independientes administrables. Initial state: previous phase F00 accepted. Prerequisite: F00-06. Scope is only the tasks below; later stages excluded. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS, docs/backend/architecture/NAMING_CONVENTIONS.md, DEPENDENCY_RULES.md, TESTING_STRATEGY.md and artifact Quick Contracts relevant to listed files. All new paths proposed; existing config paths verified. No code in planning PR.
## Tasks

### F01-01 — Bootstrap administrador
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** Specify existing login/logout routes and exact CLI arguments, duplicate email behavior, native hashing and admin bootstrap authorization after F00-04. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
**Depends on:** F00-06. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/start/routes.ts`
- `apps/backend/app/controllers/new_account_controller.ts`
- `apps/backend/commands/create_admin.ts`
- `apps/backend/config/auth.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** REUSE — starter admin auth; verify auth 10.1.1 guard and Ace bootstrap. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
**Technical contract:** Reuse native users/tokens; disable public signup; CLI creates admin via native hashing; verify login/logout and authorization.
**Ordered contract integration:**
- [ ] Implement or verify: Reuse native users/tokens.
- [ ] Apply and verify: disable public signup.
- [ ] Apply and verify: CLI creates admin via native hashing.
- [ ] Apply and verify: verify login/logout and authorization.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Anonymous signup cannot grant admin; invalid token 401. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F01-02 — DTO y búsqueda con primer consumidor
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** D03 must prove distinct DTO brands, typed heterogeneous search dispatch and native paginator; reserve exact Unit/Feature paths and signatures from DTO/SEARCH_REPOSITORY standards. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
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
- [ ] Implement or verify: Verify DTO and SEARCH_REPOSITORY gates.
- [ ] Apply and verify: implement only shared behavior needed for projects.
- [ ] Apply and verify: test distinct brands, normalization, custom messages, scope, stable order, overflow.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** No unsafe casts; no feature adoption before proof. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F01-03 — Persistencia proyectos y configuración
- [ ] Accepted by orchestrator (PENDING)
**Executability: READY after F01-02 acceptance.** Owner-approved project configuration contract: exactly one logical agent configuration per project with required `agent_name` (varchar(100)), `system_prompt` (bounded text) and `model` (varchar(128)); `revision` starts at 1. All three configuration values are supplied explicitly when creating a project; do not invent defaults. No separate agent, prompt or prompt-version tables. `login_url` is not part of project configuration: OAuth authorization discovery and redirect details belong to F07 and the MCP authorization server. Define concrete repository signatures and one shared Lucid transaction for project + initial config creation; no partial project may remain if config creation fails.
**Depends on:** F01-02. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/database/migrations/ — Ace-generated only: projects/project_configs (see DATA_MODEL)`
- `apps/backend/src/modules/projects/infrastructure/models/project.model.ts`
- `apps/backend/src/modules/projects/infrastructure/repositories/project.repository.ts`
- `apps/backend/src/modules/projects/infrastructure/models/project_config.model.ts`
- `apps/backend/src/modules/projects/infrastructure/repositories/project_config.repository.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — Lucid schema, constraints and transactions. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Run project migrations and persistence Feature tests against container PostgreSQL; recreate backend and verify project/config rows.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Create Ace-generated migrations from DATA_MODEL; implement native models and concrete repositories; atomically create project plus its required initial config (`agent_name`, `system_prompt`, `model`); start `revision=1`; config updates increment revision atomically.
**Ordered contract integration:**
- [ ] Implement or verify: Create migrations from DATA_MODEL.
- [ ] Apply and verify: implement native models and concrete repositories.
- [ ] Apply and verify: atomic create project/config.
- [ ] Apply and verify: config revision.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Rollback on partial failure; unique config; no delete. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F01-04 — CRUD y configuración REST
- [ ] Accepted by orchestrator (PENDING)
**Executability: READY after F01-03 acceptance.** REST contract: `POST /api/v1/projects` creates a project and its initial configuration atomically; request requires `name`, `agentName`, `systemPrompt`, `model`. `GET /api/v1/projects` returns stable paginated results; `GET /api/v1/projects/:id` returns project plus configuration; `PATCH /api/v1/projects/:id` updates only project `name`/`isActive`; `PUT /api/v1/projects/:id/config` replaces `agentName`, `systemPrompt`, `model` and increments revision. Bounds: name 1–100 chars, agentName 1–100 chars, model 1–128 chars, systemPrompt non-empty and bounded to 20,000 chars. No defaults. `loginUrl` is excluded; F07 owns OAuth discovery. Response uses camelCase DTO fields and never exposes token hashes/secrets. Orchestrator must reserve any additional exact paths needed by the normative artifacts before dispatch.
**Depends on:** F01-03. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/src/modules/projects/application/actions/create_project.action.ts`
- `apps/backend/src/modules/projects/application/dtos/create_project.dto.ts`
- `apps/backend/tests/unit/projects/create_project.action.spec.ts`
- `apps/backend/src/modules/projects/application/actions/search_projects.action.ts`
- `apps/backend/src/modules/projects/application/dtos/search_projects.dto.ts`
- `apps/backend/tests/unit/projects/search_projects.action.spec.ts`
- `apps/backend/src/modules/projects/application/actions/get_project.action.ts`
- `apps/backend/src/modules/projects/application/dtos/get_project.dto.ts`
- `apps/backend/tests/unit/projects/get_project.action.spec.ts`
- `apps/backend/src/modules/projects/application/actions/update_project.action.ts`
- `apps/backend/src/modules/projects/application/dtos/update_project.dto.ts`
- `apps/backend/tests/unit/projects/update_project.action.spec.ts`
- `apps/backend/src/modules/projects/application/actions/update_project_config.action.ts`
- `apps/backend/src/modules/projects/application/dtos/update_project_config.dto.ts`
- `apps/backend/tests/unit/projects/update_project_config.action.spec.ts`
- `apps/backend/app/controllers/projects.controller.ts`
- `apps/backend/app/transformers/projects.resource.ts`
- `apps/backend/start/routes.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — native router, Vine, transformers, exception handler and concrete DI. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Reuse project_configs agent_name, system_prompt, model and revision; MCP association is project-scoped, not a second config field.
- [ ] Validate bounded systemPrompt and supported model identifier; update revision atomically; test two independent project configurations and redacted output.
**Technical contract:** POST/GET /api/v1/projects; GET/PATCH /projects/:id; PUT /projects/:id/config; validated name, isActive, agentName,systemPrompt,model; return redacted ProjectDto; list stable search.
**Ordered contract integration:**
- [ ] Implement or verify: POST/GET /api/v1/projects.
- [ ] Apply and verify: GET/PATCH /projects/:id.
- [ ] Apply and verify: PUT /projects/:id/config.
- [ ] Apply and verify: validated name, isActive, agentName,systemPrompt,model.
- [ ] Apply and verify: return redacted ProjectDto.
- [ ] Apply and verify: list stable search.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. CONTROLLER: authorize route, validate DTO, invoke one Action, serialize via listed Resource; Feature invalid/unauthorized/success. RESOURCE: native transformer, explicit public fields, omit secrets.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** 201/200, 401/403/404/422; no arbitrary config fields. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F01-05 — Token integración y CLI
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** Resolve token format/entropy/hash, expiry/rotation rules, CLI args, one-time response and middleware registration path; specify transaction and errors. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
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
- `apps/backend/app/controllers/project_tokens.controller.ts`
- `apps/backend/app/transformers/project_tokens.resource.ts`
- `apps/backend/app/middleware/project_auth.middleware.ts`
- `apps/backend/commands/create_project.ts`
- `apps/backend/start/routes.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — auth token provider and Ace; project token semantics separate from admin identity. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Run actual approved project CLI via docker compose exec backend node ace <verified command>; verify REST from independent Compose fixture using backend network alias ai-gateway.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Issue high entropy token once, store hash; atomic rotate/revoke; POST/DELETE /projects/:id/token; derive trusted project from Bearer; CLI uses same Actions.
**Ordered contract integration:**
- [ ] Implement or verify: Issue high entropy token once, store hash.
- [ ] Apply and verify: atomic rotate/revoke.
- [ ] Apply and verify: POST/DELETE /projects/:id/token.
- [ ] Apply and verify: derive trusted project from Bearer.
- [ ] Apply and verify: CLI uses same Actions.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. CONTROLLER: authorize route, validate DTO, invoke one Action, serialize via listed Resource; Feature invalid/unauthorized/success. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic. RESOURCE: native transformer, explicit public fields, omit secrets. MIDDLEWARE: trusted authentication context and rejection before controller; no business logic.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** 401 invalid, 403 inactive, 404 cross-project; no token in logs. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

## Phase acceptance and manual verification
Orchestrator reviews each task and phase regression; reproduce observable result above using isolated fixtures, verify negative cases and schema constraints. Real providers only user-authorized. No phase accepted until all task checkboxes and evidence are valid. Rollback own changes only; migrations reverse dependency order in disposable DB. Record blockers in HISTORY.
