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
**Implementation and technical contract:** Verify Node >=24, npm version, npm ci in isolated checkout; inspect actual locked packages and scripts; record baseline build/typecheck and installed APIs.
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
**Implementation and technical contract:** Install pg in owning workspace; validate DB host/port/name/user/password; migrate existing users/tokens on disposable PostgreSQL 17; verify schema generation and rollback/reapply.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** No SQLite data migration without approval; DB credentials not logged. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F00-03 — Japa aislado
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F00-02. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/tests/bootstrap.ts`
- `apps/backend/.env.test.example`
- `apps/backend/tests/feature/setup/database.spec.ts`
**Implementation and technical contract:** Reject non-test DB before migration; verify Unit/Feature discovery and fake transport; prove isolated migration and rollback.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Wrong database rejected before mutation; no live network. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F00-04 — Compatibilidad naming y DI
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F00-03. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `isolated temporary proof of concept only`
- `apps/backend/adonisrc.ts`
- `apps/backend/package.json`
**Implementation and technical contract:** Run native Ace help; verify dot names, module-local Lucid model, generated schema, relations, auth, Request/Resource, Tuyau, concrete DI; remove temporary fixture.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Record typecheck/build/test evidence; incompatibility blocks F01. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F00-05 — Selección asíncrona mínima
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F00-04. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `docs/plans/mvp/DECISIONS.md`
- `isolated temporary spike`
**Implementation and technical contract:** Compare native facilities and durable PostgreSQL options; simulate crash between commit and scheduling, duplicate claim and restart; select D02 with approval.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** No in-memory-only acceptance; no custom engine without approval. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F00-06 — Compatibilidad Mastra
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F00-05. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `docs/plans/mvp/DECISIONS.md`
- `isolated temporary spike`
**Implementation and technical contract:** Inspect locked Mastra packages and types; verify Gemini model API, MCP discovery, tool approval interception, persistence/resume, native storage isolation; no real provider calls.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Record supported signatures and gaps; D06 unresolved blocks execution. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

## Phase acceptance and manual verification
Orchestrator reviews each task and phase regression; reproduce observable result above using isolated fixtures, verify negative cases and schema constraints. Real providers only user-authorized. No phase accepted until all task checkboxes and evidence are valid. Rollback own changes only; migrations reverse dependency order in disposable DB. Record blockers in HISTORY.
