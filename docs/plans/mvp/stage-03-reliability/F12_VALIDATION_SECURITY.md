# F12 — VALIDATION_SECURITY
Stage 3
## Objective and observable result
Security audit and bounded corrections. Initial state: previous phase accepted; prerequisite F11-06. Scope only listed tasks; no future channels or external business logic. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS and applicable architecture NAMING_CONVENTIONS, DEPENDENCY_RULES, TESTING_STRATEGY and artifact Quick Contracts. Proposed paths subject to compatibility gates.
## Tasks

### F12-01 — Audit ingress and authorization
- [ ] Accepted by orchestrator (PENDING)
**Executability: RESEARCH.** Use audit skill to compare actual tracked ingress/authorization with normative rules and accepted contracts; reproduce findings with isolated fixtures, distinguish confirmed vs unknown. Record exact file/line, correction, test and severity in existing phase evidence; no fixes. Owner approves exact reservations and limits for F12-02/03.
**Depends on:** F11-06. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `docs/plans/mvp/audits/security.md`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** REUSE — existing audit skill and ingress contracts. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
**Technical contract:** Trace REST, CLI, webhook, job, MCP, callback and frontend; matrix only findings with exact standard and correction; classify severity.
**Ordered contract integration:**
- [ ] Implement or verify: Trace REST, CLI, webhook, job, MCP, callback and frontend.
- [ ] Apply and verify: matrix only findings with exact standard and correction.
- [ ] Apply and verify: classify severity.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** No fixes until findings and reservations approved. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

### F12-02 — Harden network and credentials
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** F12-01 must provide confirmed findings, exact existing files and failing tests; no speculative hardening. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
**Depends on:** F12-01. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `bounded discovery from approved security audit`
- `existing clients/config only`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — native encryption and transport controls; custom SSRF only for gaps. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Verify network isolation, no DB published port, destination allowlist/pinning and image secret scan; do not disable SSRF for Docker.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Verify DNS pinning, redirect denial, private address policy and TLS for project-configured MCP destinations under D05/D13; verify encryption/key rotation, redaction and request caps across applicable Gateway boundaries. These MCP destination controls do not apply to the operator-configured Evolution base URL: F02 validates only its absolute URL syntax, accepts HTTP or HTTPS, and lets the actual Evolution request determine reachability.
**Ordered contract integration:**
- [ ] Implement or verify: Verify MCP DNS pinning, redirect denial, private address policy and TLS under D05/D13; verify applicable encryption/key rotation, redaction and request caps. Preserve the F02 Evolution URL contract (absolute HTTP/HTTPS syntax validation only; no DNS/IP/HTTPS-only preflight).
- [ ] Apply and verify: apply approved findings.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** Rebinding, redirect, secret leakage tests pass. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

### F12-03 — Harden limits and revalidation
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** F12-01/D10 must settle numeric limits, retention, exact middleware/action paths and error mapping. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
**Depends on:** F12-02. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `bounded discovery from approved security audit`
- `existing middleware/actions only`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — official limiter compatibility; existing Gateway authorization. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
**Technical contract:** Approve rate limits, message/tool bounds and retention; revalidate schema/config/session at claim; reject stale approval.
**Ordered contract integration:**
- [ ] Implement or verify: Approve rate limits, message/tool bounds and retention.
- [ ] Apply and verify: revalidate schema/config/session at claim.
- [ ] Apply and verify: reject stale approval.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** 429 where justified; stale schema no call; negative cases. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

## Phase acceptance and manual verification
Review all task evidence, run applicable regression, reproduce objective with synthetic fixtures; user performs real E2E only when authorized. Rollback own changes only, migrations reverse dependency order in disposable DB. No phase acceptance without valid evidence and all task checkboxes. Record blockers in HISTORY.
