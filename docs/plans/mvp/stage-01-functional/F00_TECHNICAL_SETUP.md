# F00 — TECHNICAL_SETUP
Stage 1 — controlled functional MVP
## Objective and observable result
Backend operativo y gates de compatibilidad. Initial state: starter baseline in README; no Gateway features verified. Prerequisite: none. Scope is only the tasks below; later stages excluded. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS, docs/backend/architecture/NAMING_CONVENTIONS.md, DEPENDENCY_RULES.md, TESTING_STRATEGY.md and artifact Quick Contracts relevant to listed files. All new paths proposed; existing config paths verified. No code in planning PR.
## Tasks

### F00-01 — Inventario runtime y lockfile
- [x] Accepted by orchestrator (runtime discovery; D13 base remains open)
**Executability: RESEARCH.** Compare actual Node/npm with engines/packageManager and lockfile, not upgrades; inspect workspace ownership and installed versions with npm ci/npm ls in isolated checkout; record Node/npm versions, lockfile integrity, build/typecheck baseline and exact failures. Accept only reproducible matching runtime or owner-approved correction. Unblocks F00-02 onward.
**Depends on:** none. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `package.json`
- `package-lock.json`
- `apps/backend/package.json`
- `apps/backend/adonisrc.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — runtime/lockfile; npm ci and package exports. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [x] Inspect root workspace lockfile, backend scripts and Ace help; verify Docker Engine/Compose v2, official Node 24 image and PostgreSQL 17 image; record exact image tags/digests and Adonis build output/workspace runtime dependency layout. No dependency additions without approval.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Verify Node >=24, npm version, npm ci in isolated checkout; inspect actual locked packages and scripts; record baseline build/typecheck and installed APIs.
**Ordered contract integration:**
- [x] Implement or verify: Verify Node >=24, npm version, npm ci in isolated checkout.
- [x] Apply and verify: inspect actual locked packages and scripts.
- [x] Apply and verify: record baseline build/typecheck and installed APIs.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Runtime/version mismatch blocks; no feature code. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** runtime evidence recorded in HISTORY (2026-12-19); D13 Compose persistence/network proof belongs to F00-02 and remains open.

### F00-02 — PostgreSQL y Lucid
- [x] Accepted by orchestrator (local evidence and remote review)
**Executability: RESEARCH.** Compare official Node 24 multi-stage workspace build vs retaining workspace runtime layout; compare existing pg availability vs approved official driver installation; verify Compose/PG17 tags, CLI path, env and health route contract. D13 base evidence is mandatory; no dependency install or production Docker files until owner approves exact layout/driver and health contract. Then orchestrator specifies implementation steps in this same task. Blocks F00-03 and F01 onward.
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
- `apps/backend/.env.test` (test database name only; owner-authorized health test validation)
- `apps/backend/tests/feature/health.spec.ts`
- `apps/backend/start/routes.ts` (health route only; exact additional artifacts reserved before dispatch)
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — Lucid 22.5.1 database config, migrations and pg driver; no pool wrapper. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [x] Verify pg driver availability; install in owning workspace only after explicit dependency approval
- [x] Reserve root Dockerfile, compose.yaml, .dockerignore and backend config/database.ts, start/env.ts, .env.example; root context required by npm workspaces.
- [x] Build Linux Node 24 image with npm 10.9.4 and npm ci from root lockfile; run npm run build --workspace=@api-starter-kit/backend; verify compiled bin/server.js and ace CLI location, production dependency closure including Mastra before choosing runtime COPY layout. Do not assume standalone build includes root dependencies.
- [x] Define backend and postgres services only; PostgreSQL 17 named volume, private DB network, backend also on external integration network ai-gateway-integration (proposed configurable name). No database host port. Backend HOST=0.0.0.0, PORT=3333 proposed configurable, host publication bound to 127.0.0.1 by default; DB_HOST=postgres. Separate internal DNS from browser/public APP_URL.
- [x] Inject APP_KEY, DB credentials and provider secrets at runtime; examples placeholders only; exclude .env, node_modules, build outputs, Git and local data from image context; no secret build args or copied env files. Use non-root runtime where compatible.
- [x] Use PostgreSQL pg_isready healthcheck and depends_on service_healthy; backend basic readiness via native HTTP route and DB query if required, reserve start/routes.ts and health controller/action only if architecture requires; no new health package by default.
- [x] Verify docker compose config --quiet; docker network create ai-gateway-integration only if absent; docker compose build backend; docker compose up -d postgres; docker compose run --rm backend node ace migration:run (verify production flags and CLI path via help); docker compose up -d backend; docker compose ps; docker compose exec backend node ace migration:status. Explicit migrations, not automatic per replica.
- [x] Recreate backend and postgres without deleting volumes; verify existing rows persist. Never use down -v on shared data; rollback only disposable test DB.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Verify pg availability; installation requires owner approval; validate DB host/port/name/user/password; migrate existing users/tokens on disposable PostgreSQL 17; verify schema generation and rollback/reapply.
**Ordered contract integration:**
- [x] Implement or verify: Verify pg availability; installation requires owner approval.
- [x] Apply and verify: validate DB host/port/name/user/password.
- [x] Apply and verify: migrate existing users/tokens on disposable PostgreSQL 17.
- [x] Apply and verify: verify schema generation and rollback/reapply.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** No SQLite data migration without approval; DB credentials not logged. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Explicit gate:** D13 build/DB closure before F01-01; D13 transport closure F03-01 before F03-02; F06 final Docker evidence.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** accepted 2026-12-19; D13 base closed on owner-supplied local evidence and remote code review. Single backend env template; Compose commands use `--env-file apps/backend/.env`; compiled CLI `node ace.js`. See HISTORY. F00-03 next; permanent test isolation guard remains pending.

### F00-03 — Japa aislado
- [x] Accepted by orchestrator (local verification)
**Executability: RESEARCH — implementation candidate pending local verification.** Owner approved exact NODE_ENV=test and DB_DATABASE=ai_gateway_test, disposable PostgreSQL and reuse of existing .env.test. Guard signature assertTestDatabase(environment: string, database: string): void; rejects every other name/environment before native migration hook. No external provider exists in this setup; no speculative fake binding. Run the backend and Japa locally against disposable PostgreSQL 17 without shared credentials; use Docker for PostgreSQL only if needed.
**Depends on:** F00-02. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/tests/bootstrap.ts`
- `apps/backend/.env.test` (existing, unchanged)
- `apps/backend/tests/unit/setup/database.spec.ts`
- `apps/backend/tests/feature/setup/database.spec.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — Japa 5.4.0 native suites and database isolation. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [x] Use an isolated disposable PostgreSQL test DB; verify the guard before migration and run Unit/Feature with the native local scripts. If PostgreSQL runs in Docker, isolate its resources and record the command and exit code. No production secrets or shared mutable DB.
**Docker acceptance:** Reuse the accepted D13 base evidence; do not rebuild or rerun the backend in Docker for these tests. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Reject non-test DB before migration; verify Unit/Feature discovery and fake transport; prove isolated migration and rollback.
**Ordered contract integration:**
- [x] Implement or verify: Reject non-test DB before migration.
- [x] Apply and verify: Unit/Feature discovery; no provider transport exists in this setup.
- [x] Apply and verify: prove isolated migration and rollback.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Wrong database rejected before mutation; no live network. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Checkpoint:** accepted on local runtime evidence and review of the setup hook. See HISTORY. Next: F00-04.

### F00-04 — Compatibilidad naming y DI
- [x] Accepted by orchestrator (isolated native compatibility)
**Executability: RESEARCH.** Compare native generated naming/layout with approved dot filenames/module-local models; test DI, schema generation, auth, Vine, Transformer, Tuyau and Japa in disposable fixture. Accept only passing build/typecheck/tests or owner-approved minimal exception. Blocks F01-02 and feature artifacts.
**Depends on:** F00-03. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `isolated temporary proof of concept only`
- `apps/backend/adonisrc.ts`
- `apps/backend/package.json`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — core 7.7.2 DI/Ace, Lucid 22.5.1 model discovery, Tuyau 1.3.1. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
**Technical contract:** Run native Ace help; verify dot names, module-local Lucid model, generated schema, relations, auth, Request/Resource, Tuyau, concrete DI; remove temporary fixture.
**Ordered contract integration:**
- [x] Implement or verify: Run native Ace help.
- [x] Apply and verify: dot names, module-local Lucid model, generated schema, relations, auth, Request/Resource, Tuyau, concrete DI.
- [x] Apply and verify: remove temporary fixture.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Record typecheck/build/test evidence; incompatibility blocks F01. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Checkpoint:** accepted on isolated local proof. For module-local Tuyau inference, use a resolvable package alias, lazy controller import and named route. No permanent alias or production fixture added; feature-specific DTO adoption still follows its own gate. See HISTORY. Next: F00-05.

### F00-05 — Selección asíncrona mínima
- [x] Accepted by orchestrator (pg-boss 12.43.0)
**Executability: RESEARCH.** Compare native durable jobs, official compatible package, PostgreSQL recovery using existing records; reject memory-only scheduling and custom engine by default. Run D02 crash/duplicate/order/restart tests; record exact APIs, atomicity, worker command and cost. Owner approves selection; update F02-05/F05/F09 before dispatch.
**Depends on:** F00-04. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `docs/plans/mvp/DECISIONS.md`
- `isolated temporary spike`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — native/official durable jobs; exact package/version not selected. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [x] Evaluate worker operation: pg-boss runs in a Node application process via `start()`/`work()` on the existing PostgreSQL; a separate Compose service is not required by the package. Reserve the deployment entrypoint during integration; no Redis.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Compare native facilities and durable PostgreSQL options; simulate crash between commit and scheduling, duplicate claim and restart; select D02 with approval.
**Ordered contract integration:**
- [x] Implement or verify: Compare native facilities and durable PostgreSQL options.
- [x] Apply and verify: producer crash after commit, duplicate processing with an idempotent effect and restart against pg-boss.
- [x] Apply and verify: select D02 with owner approval.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** No in-memory-only acceptance; no custom engine without approval. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Explicit gate:** D02 closure before F02-05 and F05-01; F09 extends accepted mechanism.
**Checkpoint:** D02 closed. Adonis Events 10.2.0 was in-process; Adonis Queue 0.8.0 / Boringnode 0.10.1 dispatched outside the Lucid transaction in the verified adapter. pg-boss 12.43.0 passed atomic Lucid commit/rollback, durable ACK, recovery after producer/DB restart, idempotent duplicate DB effect, per-key FIFO, bounded retries and abandoned-job recovery. See HISTORY for commands, [DECISIONS](../DECISIONS.md) for the approved contract. No dependency installed in the repo. Next: F00-06.

### F00-06 — Compatibilidad Mastra
- [x] Accepted by orchestrator (native compatibility and limits)
**Executability: RESEARCH.** Compare native Mastra agent/tool/memory/storage APIs and supported Gemini model integration against locked packages; fake model/MCP, isolated PG; record exact signatures, dynamic context, isolation, interception and restart evidence. No live calls or custom engine. Accept only compatible minimal composition; update F04-01/02/03.
**Depends on:** F00-05. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `docs/plans/mvp/DECISIONS.md`
- `isolated temporary spike`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — Mastra Agent, Memory, MCPClient, PostgresStore, approval/resume. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [x] Inspect locked Agent/Memory/PostgresStore/MCPClient exports and Gemini model integration; record exact signatures and source locations.
- [x] Prove dynamic project instructions and tool sets, stable resource/thread IDs and restart persistence with two projects and two senders.
- [x] Prove approval/suspend/resume across separate webhook fixtures and process restart, independent sequential approvals and invalid tool call ID. Inspect the approval API: no substitute arguments; Gateway still validates the current proposal and arguments. Reproduce uncertain dispatch replay.
- [x] Record the owner-approved no-auto-replay limit and durable reconciliation guard in D06. Keep dependent execution blocked until F04-03 verifies the guard.
- [x] Run native Mastra storage and restart spike against container PostgreSQL with isolated schema/database; reuse F00-02 runtime image imports and verify the Gemini request with intercepted transport. No live provider calls.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Inspect locked Mastra packages and types; verify Gemini model API, MCP discovery, tool approval interception, persistence/resume, native storage isolation; no real provider calls.
**Ordered contract integration:**
- [x] Implement or verify: Inspect locked Mastra packages and types.
- [x] Apply and verify: Gemini model API, MCP discovery, tool approval interception, persistence/resume, native storage isolation.
- [x] Apply and verify: no real provider calls.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Record supported signatures and gaps; D06 unresolved blocks execution. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Checkpoint:** accepted on native compatibility and documented recovery limits. No live calls, new dependencies or Gateway implementation. D06 remains open for F04-03. F00 complete; current authorization does not include F01.

## Phase acceptance and manual verification
Orchestrator reviews each task and phase regression; reproduce observable result above using isolated fixtures, verify negative cases and schema constraints. Real providers only user-authorized. No phase accepted until all task checkboxes and evidence are valid. Rollback own changes only; migrations reverse dependency order in disposable DB. Record blockers in HISTORY.
