# F06 — FUNCTIONAL_ACCEPTANCE
Stage 1 — controlled functional MVP
## Objective and observable result
Controlled real-world acceptance test. Initial state: previous phase F05 accepted. Prerequisite: F05-04. Scope is only the tasks below; later stages excluded. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS, docs/backend/architecture/NAMING_CONVENTIONS.md, DEPENDENCY_RULES.md, TESTING_STRATEGY.md and artifact Quick Contracts relevant to listed files. All new paths proposed; existing config paths verified. No code in planning PR.
## Tasks

### F06-01 — Vertical regression and tenant isolation
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** F02-01/D05/D06 must supply exact fixture payloads, expected states and test paths; enumerate R13–R17 as well as R01–R12. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
**Depends on:** F05-04. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/tests/feature/messaging/functional_flow.spec.ts`
- `apps/backend/tests/feature/projects/isolation.spec.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — Japa vertical regression with fake providers. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Verify two projects with distinct instructions/tools, dynamic discovery after tool add/remove, two senders and memory after restart.
- [ ] Exercise multi-webhook expense fixture: 50 Bs → missing category → eligible read-only lookup without approval → create approval → register approval; repeat equivalent inventory fixture.
- [ ] Verify no repeated valid data request, no fabricated success and independent policy per call. False, missing or untrusted hints require approval for authorized public tools; protected or unknown authorization blocks even with an explicit true hint. Exercise the common dispatch guard on both paths.
- [ ] Verify ten-minute expiry, changed intent, explicit natural language and commands, ambiguous replies, modified arguments, injected instructions, no secrets in memory and no replay after uncertain dispatch.
- [ ] Verify build, compose startup, health, PostgreSQL, migrations, CLI, independent REST, Evolution webhook using the authentication mechanism confirmed in F02-01, authorized internal MCP, fake Gemini, memory persistence after recreation, secret-free image, no fixed IP/local paths and tenant isolation; record evidence per item.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Fake Evolution/Gemini/MCP: create two projects, QR, text, discover, approve, cancel, protected blocked, duplicate, cross-project denied; run full backend tests.
**Ordered contract integration:**
- [ ] Implement or verify: Fake Evolution/Gemini/MCP: create two projects, QR, text, discover, approve, cancel, protected blocked, duplicate, cross-project denied.
- [ ] Apply and verify: run full backend tests.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** All required checks pass; no live traffic. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F06-02 — Manual end-to-end procedure
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED until F06-01 acceptance and separate authorization.** Verification-only task; use accepted dependency evidence and existing tests/phase document. Record exact commands/results or user evidence; stop on failure.
**Depends on:** F06-01. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `docs/plans/mvp/stage-01-functional/F06_FUNCTIONAL_ACCEPTANCE.md`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** REUSE — existing manual E2E procedure; no new test framework. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] User manual E2E includes multi-turn memory, restart and eligible read-only tool and separately confirmed mutation tools; record evidence for each scenario.
- [ ] User manual E2E in Docker: real Evolution WhatsApp text, Gemini, MCP discovery and direct eligible read and independent mutation approvals; restart between turns; verify external project connectivity and persistence; record user results, no live automated calls.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Prepare isolated real Evolution/Gemini/MCP public harmless tool scenario, exact config placeholders, expected outputs, cleanup; user executes and records evidence.
**Ordered contract integration:**
- [ ] Implement or verify: Prepare isolated real Evolution/Gemini/MCP public harmless tool scenario, exact config placeholders, expected outputs, cleanup.
- [ ] Apply and verify: user executes and records evidence.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** No stage 2 without user validation or explicit recorded blocker/approval. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

## Phase acceptance and manual verification
Orchestrator reviews each task and phase regression; reproduce observable result above using isolated fixtures, verify negative cases and schema constraints. Real providers only user-authorized. No phase accepted until all task checkboxes and evidence are valid. Rollback own changes only; migrations reverse dependency order in disposable DB. Record blockers in HISTORY.
