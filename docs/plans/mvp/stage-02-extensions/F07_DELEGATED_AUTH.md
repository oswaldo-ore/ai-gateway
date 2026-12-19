# F07 — DELEGATED_AUTH
Stage 2
## Objective and observable result
Protected tools enabled only with verified user session. Initial state: previous phase accepted; prerequisite F06-02. Scope only listed tasks; no future channels or external business logic. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS and applicable architecture NAMING_CONVENTIONS, DEPENDENCY_RULES, TESTING_STRATEGY and artifact Quick Contracts. Proposed paths subject to compatibility gates.
## Tasks

### F07-01 — Recover latest callback contract
- [ ] Accepted by orchestrator (PENDING)
**Executability: RESEARCH.** Inspect latest actual Gateway/Dios Vivo PR branches and tests; compare current callback contract with proposed D07, not legacy docs. Record exact link, route, request/response, errors, PAT/assertion, expiry, retry and browser URL; owner approves compatibility; update F07-02–04 before dispatch.
**Depends on:** F06-02. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `docs/plans/mvp/DECISIONS.md`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — existing delegated callback contract and core auth/crypto facilities. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
**Technical contract:** Inspect Gateway/Dios Vivo latest branches and callback tests; settle link, PAT, issuer/subject, assertion and expiry; verify D07 with owner.
**Ordered contract integration:**
- [ ] Implement or verify: Inspect Gateway/Dios Vivo latest branches and callback tests.
- [ ] Apply and verify: settle link, PAT, issuer/subject, assertion and expiry.
- [ ] Apply and verify: verify D07 with owner.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** No stale six-digit or legacy callback assumptions. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

### F07-02 — Issue challenge
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** D07 must settle challenge token format, expiry, browser URL and replacement rules, DTO and repository signatures. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
**Depends on:** F07-01. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `apps/backend/database/migrations/ — Ace-generated auth_challenges per DATA_MODEL`
- `apps/backend/src/modules/auth/infrastructure/models/auth_challenge.model.ts`
- `apps/backend/src/modules/auth/infrastructure/repositories/auth_challenge.repository.ts`
- `apps/backend/src/modules/auth/application/actions/initiate_login.action.ts`
- `apps/backend/src/modules/auth/application/dtos/initiate_login.dto.ts`
- `apps/backend/tests/unit/auth/initiate_login.action.spec.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** CUSTOM — single-use external challenge; native crypto and Lucid persistence. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
**Technical contract:** Generate high entropy single-use hash-bound challenge, trusted project/identity and expiry; send HTTPS login link outside AI context; no raw token logs.
**Ordered contract integration:**
- [ ] Implement or verify: Generate high entropy single-use hash-bound challenge, trusted project/identity and expiry.
- [ ] Apply and verify: send HTTPS login link outside AI context.
- [ ] Apply and verify: no raw token logs.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** Expired, wrong sender and duplicate challenges rejected. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

### F07-03 — Consume callback and session
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** D07 must settle exact callback route (including integration identifier if required), body, status mapping, atomic receipt/session replacement and credential format. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
**Depends on:** F07-02. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `apps/backend/database/migrations/ — Ace-generated auth_sessions per DATA_MODEL`
- `apps/backend/src/modules/auth/infrastructure/models/auth_session.model.ts`
- `apps/backend/src/modules/auth/infrastructure/repositories/auth_session.repository.ts`
- `apps/backend/src/modules/auth/application/actions/accept_auth_callback.action.ts`
- `apps/backend/src/modules/auth/application/dtos/accept_auth_callback.dto.ts`
- `apps/backend/tests/unit/auth/accept_auth_callback.action.spec.ts`
- `apps/backend/app/controllers/auth_callbacks.controller.ts`
- `apps/backend/app/transformers/auth_callbacks.resource.ts`
- `apps/backend/start/routes.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** CUSTOM — atomic callback receipt/session using Lucid and core encryption. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Verify callback from independent project container via internal DNS, and browser login link via configured browser-reachable URL; never expose private alias in user link.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** POST /api/v1/auth/callbacks with project bearer; exact body per D07; atomically consume challenge and store encrypted credential; exact retry idempotent; no user creation.
**Ordered contract integration:**
- [ ] Implement or verify: POST /api/v1/auth/callbacks with project bearer.
- [ ] Apply and verify: exact body per D07.
- [ ] Apply and verify: atomically consume challenge and store encrypted credential.
- [ ] Apply and verify: exact retry idempotent.
- [ ] Apply and verify: no user creation.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. CONTROLLER: authorize route, validate DTO, invoke one Action, serialize via listed Resource; Feature invalid/unauthorized/success. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic. RESOURCE: native transformer, explicit public fields, omit secrets.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** Wrong project 404, invalid 401/422, expired 410, conflicting replay 409; concurrent callback one session. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

### F07-04 — Protected tool authorization
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** D07/D06 must settle actor assertion claims, session lookup, protected tool gating and fresh approval resume contract. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
**Depends on:** F07-03. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `apps/backend/src/modules/auth/application/actions/resolve_auth_session.action.ts`
- `apps/backend/src/modules/auth/application/dtos/resolve_auth_session.dto.ts`
- `apps/backend/tests/unit/auth/resolve_auth_session.action.spec.ts`
- `apps/backend/src/modules/auth/application/actions/revoke_auth_session.action.ts`
- `apps/backend/src/modules/auth/application/dtos/revoke_auth_session.dto.ts`
- `apps/backend/tests/unit/auth/revoke_auth_session.action.spec.ts`
- `apps/backend/src/modules/mcp/application/actions/execute_mcp_tool.action.ts`
- `apps/backend/src/modules/mcp/application/dtos/execute_mcp_tool.dto.ts`
- `apps/backend/tests/unit/mcp/execute_mcp_tool.action.spec.ts`
- `apps/backend/src/modules/messaging/application/actions/process_message.action.ts`
- `apps/backend/src/modules/messaging/application/dtos/process_message.dto.ts`
- `apps/backend/tests/unit/messaging/process_message.action.spec.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** CUSTOM — external session enforcement and trusted actor assertion; native Mastra resume. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Retain original objective and pending context during login; after callback recover context, rediscover tool, revalidate args/session and request fresh approval; login never authorizes execution.
**Technical contract:** Resolve session only for protected tool; verify expiry/revocation before call, propagate signed trusted actor per D07; login never confirms; resume with fresh approval.
**Ordered contract integration:**
- [ ] Implement or verify: Resolve session only for protected tool.
- [ ] Apply and verify: verify expiry/revocation before call, propagate signed trusted actor per D07.
- [ ] Apply and verify: login never confirms.
- [ ] Apply and verify: resume with fresh approval.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** Public tool no login; protected denied without session; expired confirmation invalid. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

## Phase acceptance and manual verification
Review all task evidence, run applicable regression, reproduce objective with synthetic fixtures; user performs real E2E only when authorized. Rollback own changes only, migrations reverse dependency order in disposable DB. No phase acceptance without valid evidence and all task checkboxes. Record blockers in HISTORY.
