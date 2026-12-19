# F15 — FINAL_ACCEPTANCE
Stage 3
## Objective and observable result
Full MVP acceptance. Initial state: previous phase accepted; prerequisite F14-03. Scope only listed tasks; no future channels or external business logic. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS and applicable architecture NAMING_CONVENTIONS, DEPENDENCY_RULES, TESTING_STRATEGY and artifact Quick Contracts. Proposed paths subject to compatibility gates.
## Tasks

### F15-01 — Architecture audit
- [ ] Accepted by orchestrator (PENDING)
**Executability: RESEARCH.** Use audit/review skills against actual tracked code and approved standards; compare observed artifacts with Quick Contracts and accepted task evidence; findings only with exact paths/lines and reproducible verification. Owner resolves critical/medium findings or exceptions before F15-02/03.
**Depends on:** F14-03. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `docs/plans/mvp/audits/final.md`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** REUSE — existing audit/review skills. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
**Technical contract:** Run audit over tracked backend and approved frontend standards; only findings, coverage and unknowns; review actual diff and contracts.
**Ordered contract integration:**
- [ ] Implement or verify: Run audit over tracked backend and approved frontend standards.
- [ ] Apply and verify: only findings, coverage and unknowns.
- [ ] Apply and verify: review actual diff and contracts.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** Critical/medium findings resolved or explicitly approved exceptions. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

### F15-02 — Regression and security acceptance
- [ ] Accepted by orchestrator (PENDING)
**Executability: READY.** Verification-only task; use accepted dependency evidence and existing tests/phase document; no design or code changes. Record exact commands/results or user evidence; stop on failure.
**Depends on:** F15-01. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `existing tests`
- `docs/plans/mvp/stage-03-reliability/F15_FINAL_ACCEPTANCE.md`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** REUSE — Japa regression; Mastra evals deferred unless justified. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Repeat F06 Compose acceptance plus protected callback, audio, frontend and selected worker/recovery; record actual commands and results.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Run actual Unit/Feature, build/typecheck; verify all R01–R17, two projects, private audio, protected login, exact approvals, concurrency/recovery; no live calls.
**Ordered contract integration:**
- [ ] Implement or verify: Run actual Unit/Feature, build/typecheck.
- [ ] Apply and verify: verify all R01–R17, two projects, private audio, protected login, exact approvals, concurrency/recovery.
- [ ] Apply and verify: no live calls.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** Record counts/exit; no missing mandatory evidence. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

### F15-03 — Manual E2E and release gate
- [ ] Accepted by orchestrator (PENDING)
**Executability: READY.** Verification-only task; use accepted dependency evidence and existing tests/phase document; no design or code changes. Record exact commands/results or user evidence; stop on failure.
**Depends on:** F15-02. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `docs/plans/mvp/stage-03-reliability/F15_FINAL_ACCEPTANCE.md`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** REUSE — manual acceptance procedure. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
**Technical contract:** Prepare user manual real text/audio, login, MCP public/protected, QR, restart and frontend scenarios; record user results and unresolved risks.
**Ordered contract integration:**
- [ ] Implement or verify: Prepare user manual real text/audio, login, MCP public/protected, QR, restart and frontend scenarios.
- [ ] Apply and verify: record user results and unresolved risks.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** No final acceptance until user verifies or explicitly resolves blockers; no deployment. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

## Phase acceptance and manual verification
Review all task evidence, run applicable regression, reproduce objective with synthetic fixtures; user performs real E2E only when authorized. Rollback own changes only, migrations reverse dependency order in disposable DB. No phase acceptance without valid evidence and all task checkboxes. Record blockers in HISTORY.
