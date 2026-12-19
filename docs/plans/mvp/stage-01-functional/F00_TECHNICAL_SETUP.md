# F00 — TECHNICAL_SETUP
Stage 1 — controlled functional MVP
## Objective and observable result
Backend operativo y gates de compatibilidad. Initial state: starter baseline in README; no Gateway features verified. Prerequisite: none. Scope is only the tasks below; later stages excluded. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS, docs/backend/architecture/NAMING_CONVENTIONS.md, DEPENDENCY_RULES.md, TESTING_STRATEGY.md and artifact Quick Contracts relevant to listed files. All new paths proposed; existing config paths verified. No code in planning PR.
## Tasks

### F00-01 — Inventario runtime y lockfile
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** none. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `package.json`
- `package-lock.json`
- `apps/backend/package.json`
- `apps/backend/adonisrc.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — runtime/lockfile; npm ci and package exports. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] Verify Node >=24, npm version, npm ci in isolated checkout
- [ ] inspect actual locked packages and scripts
- [ ] record baseline build/typecheck and installed APIs.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
- [ ] Inspect root workspace lockfile, backend scripts and Ace help; verify Docker Engine/Compose v2, official Node 24 image and PostgreSQL 17 image; record exact image tags/digests and Adonis build output/workspace runtime dependency layout. No dependency additions without approval.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract: Verify Node >=24, npm version, npm ci in isolated checkout; inspect actual locked packages and scripts; record baseline build/typecheck and installed APIs.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Runtime/version mismatch blocks; no feature code. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F00-02 — PostgreSQL y Lucid
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F00-01. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/config/database.ts`
- `apps/backend/start/env.ts`
- `apps/backend/.env.example`
- `package.json`
- `package-lock.json`
- `apps/backend/package.json`
- `Dockerfile`
- `compose.yaml`
- `.dockerignore`
- `.env.example`
- `apps/backend/start/routes.ts` (health route only; exact additional artifacts reserved before dispatch)
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — Lucid 22.5.1 database config, migrations and pg driver; no pool wrapper. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] Verify pg driver availability; install in owning workspace only after explicit dependency approval
- [ ] validate DB host/port/name/user/password
- [ ] migrate existing users/tokens on disposable PostgreSQL 17
- [ ] verify schema generation and rollback/reapply.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
- [ ] Reserve root Dockerfile, compose.yaml, .dockerignore, .env.example and backend config/database.ts, start/env.ts, .env.example; root context required by npm workspaces.
- [ ] Build Linux Node 24 image with npm 10.9.4 and npm ci from root lockfile; run npm run build --workspace=@api-starter-kit/backend; verify compiled bin/server.js and ace CLI location, production dependency closure including Mastra before choosing runtime COPY layout. Do not assume standalone build includes root dependencies.
- [ ] Define backend and postgres services only; PostgreSQL 17 named volume, private DB network, backend also on external integration network ai-gateway-integration (proposed configurable name). No database host port. Backend HOST=0.0.0.0, PORT=3333 proposed configurable, host publication bound to 127.0.0.1 by default; DB_HOST=postgres. Separate internal DNS from browser/public APP_URL.
- [ ] Inject APP_KEY, DB credentials and provider secrets at runtime; examples placeholders only; exclude .env, node_modules, build outputs, Git and local data from image context; no secret build args or copied env files. Use non-root runtime where compatible.
- [ ] Use PostgreSQL pg_isready healthcheck and depends_on service_healthy; backend basic readiness via native HTTP route and DB query if required, reserve start/routes.ts and health controller/action only if architecture requires; no new health package by default.
- [ ] Verify docker compose config --quiet; docker network create ai-gateway-integration only if absent; docker compose build backend; docker compose up -d postgres; docker compose run --rm backend node ace migration:run (verify production flags and CLI path via help); docker compose up -d backend; docker compose ps; docker compose exec backend node ace migration:status. Explicit migrations, not automatic per replica.
- [ ] Recreate backend and postgres without deleting volumes; verify existing rows persist. Never use down -v on shared data; rollback only disposable test DB.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract: Install pg in owning workspace; validate DB host/port/name/user/password; migrate existing users/tokens on disposable PostgreSQL 17; verify schema generation and rollback/reapply.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** No SQLite data migration without approval; DB credentials not logged. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F00-03 — Japa aislado
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F00-02. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/tests/bootstrap.ts`
- `apps/backend/.env.test.example`
- `apps/backend/tests/feature/setup/database.spec.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — Japa 5.4.0 native suites and database isolation. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] Reject non-test DB before migration
- [ ] verify Unit/Feature discovery and fake transport
- [ ] prove isolated migration and rollback.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
- [ ] Use separate Compose project/test DB and isolated volumes; verify test guard before migration, run Unit/Feature with verified build/test target; no production secrets or shared mutable DB.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract: Reject non-test DB before migration; verify Unit/Feature discovery and fake transport; prove isolated migration and rollback.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Wrong database rejected before mutation; no live network. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F00-04 — Compatibilidad naming y DI
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F00-03. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `isolated temporary proof of concept only`
- `apps/backend/adonisrc.ts`
- `apps/backend/package.json`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — core 7.7.2 DI/Ace, Lucid 22.5.1 model discovery, Tuyau 1.3.1. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] Run native Ace help
- [ ] verify dot names, module-local Lucid model, generated schema, relations, auth, Request/Resource, Tuyau, concrete DI
- [ ] remove temporary fixture.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
**Technical contract:** Run native Ace help; verify dot names, module-local Lucid model, generated schema, relations, auth, Request/Resource, Tuyau, concrete DI; remove temporary fixture.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Record typecheck/build/test evidence; incompatibility blocks F01. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F00-05 — Selección asíncrona mínima
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F00-04. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `docs/plans/mvp/DECISIONS.md`
- `isolated temporary spike`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — native/official durable jobs; exact package/version not selected. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] Compare native facilities and durable PostgreSQL options
- [ ] simulate crash between commit and scheduling, duplicate claim and restart
- [ ] select D02 with approval.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
- [ ] Evaluate whether selected durable mechanism runs in backend process or requires separate worker; only add worker service when proven necessary, reuse same image and verified command; no Redis by default.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract: Compare native facilities and durable PostgreSQL options; simulate crash between commit and scheduling, duplicate claim and restart; select D02 with approval.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** No in-memory-only acceptance; no custom engine without approval. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F00-06 — Compatibilidad Mastra
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F00-05. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `docs/plans/mvp/DECISIONS.md`
- `isolated temporary spike`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — Mastra Agent, Memory, MCPClient, PostgresStore, approval/resume. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] Inspect locked Mastra packages and types
- [ ] verify Gemini model API, MCP discovery, tool approval interception, persistence/resume, native storage isolation
- [ ] no real provider calls.
- [ ] Inspect locked Agent/Memory/PostgresStore/MCPClient exports and Gemini model integration; record exact signatures and source locations.
- [ ] Prove dynamic project instructions and tool sets, stable resource/thread IDs and restart persistence with two projects and two senders.
- [ ] Prove approval/suspend/resume across separate webhook invocations and process restart; test multiple sequential tools, changed arguments and uncertain dispatch.
- [ ] Record native gaps and proposed minimal complement in D06; stop dependent tasks until approved.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
- [ ] Run native Mastra storage and restart spike against container PostgreSQL with isolated schema/database; verify image runtime imports and outbound Gemini connectivity using fake provider; real calls user-authorized.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract: Inspect locked Mastra packages and types; verify Gemini model API, MCP discovery, tool approval interception, persistence/resume, native storage isolation; no real provider calls.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Record supported signatures and gaps; D06 unresolved blocks execution. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

## Phase acceptance and manual verification
Orchestrator reviews each task and phase regression; reproduce observable result above using isolated fixtures, verify negative cases and schema constraints. Real providers only user-authorized. No phase accepted until all task checkboxes and evidence are valid. Rollback own changes only; migrations reverse dependency order in disposable DB. Record blockers in HISTORY.
