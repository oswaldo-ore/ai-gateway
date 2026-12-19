# F14 — RECOVERY_OBSERVABILITY
Stage 3
## Objective and observable result
Restart recovery and operations guide. Initial state: previous phase accepted; prerequisite F13-03. Scope only listed tasks; no future channels or external business logic. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS and applicable architecture NAMING_CONVENTIONS, DEPENDENCY_RULES, TESTING_STRATEGY and artifact Quick Contracts. Proposed paths subject to compatibility gates.
## Tasks

### F14-01 — Recover pending work
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F13-03. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `apps/backend/src/modules/messaging/application/actions/recover_pending_messages.action.ts`
- `apps/backend/src/modules/messaging/application/dtos/recover_pending_messages.dto.ts`
- `apps/backend/tests/unit/messaging/recover_pending_messages.action.spec.ts`
- `apps/backend/app/jobs/recover_pending_messages.job.ts`
- `existing repositories`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — selected native scheduler/recovery APIs. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] Use selected native scheduler
- [ ] recover accepted messages, pending delivery and approval
- [ ] bounded retries only for proven safe cases.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
**Technical contract:** Use selected native scheduler; recover accepted messages, pending delivery and approval; bounded retries only for proven safe cases.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** Crash at commit/dispatch/result boundaries; no lost messages. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

### F14-02 — Structured logging and maintenance
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F14-01. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `apps/backend/config/logger.ts`
- `bounded discovery existing jobs/actions`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — core logger and native scheduling; Mastra observability only if needed. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] Correlation/project IDs, redacted logs, counts for failures/lag/uncertain
- [ ] expire eligible challenges/sessions/approvals
- [ ] retention D10.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
**Technical contract:** Correlation/project IDs, redacted logs, counts for failures/lag/uncertain; expire eligible challenges/sessions/approvals; retention D10.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** No secrets or raw prompts; uncertain not expired as failed. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

### F14-03 — Operational verification
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F14-02. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `docs/plans/mvp/stage-03-reliability/F14_RECOVERY_OBSERVABILITY.md`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** REUSE — existing operational commands and migration tooling. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] Document start/stop, migration status, backup/restore, recovery, rotation and manual reconciliation
- [ ] verify isolated restart.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
- [ ] Document actual Compose build/up/exec/migration/status/logs/recreate/backup/restore commands; verify disposable restore, never delete persistent volume by default.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract: Document start/stop, migration status, backup/restore, recovery, rotation and manual reconciliation; verify isolated restart.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** Runbook reproducible; no production deploy. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

## Phase acceptance and manual verification
Review all task evidence, run applicable regression, reproduce objective with synthetic fixtures; user performs real E2E only when authorized. Rollback own changes only, migrations reverse dependency order in disposable DB. No phase acceptance without valid evidence and all task checkboxes. Record blockers in HISTORY.
