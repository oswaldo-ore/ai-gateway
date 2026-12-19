# F11 — ADVANCED ADMINISTRATION SCREENS
Stage 2
## Objective and observable result
Extend the F01 administrative dashboard with later-phase operational screens only. The base dashboard, admin login/session, project CRUD, project configuration and project token management belong to F01 and must not be reimplemented here. Initial state: previous phase accepted; prerequisite F10-03. Scope only listed tasks; no future channels or external business logic. F11 extends the single dashboard created in F01; it does not create a second frontend app, select another framework, rebuild login/session, or repeat project/config/token management. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS and applicable architecture NAMING_CONVENTIONS, DEPENDENCY_RULES, TESTING_STRATEGY and artifact Quick Contracts. Proposed paths subject to compatibility gates.
## Tasks

### F11-01 — Incremental dashboard compatibility
- [ ] Accepted by orchestrator (PENDING)
**Executability: DEFERRED.** F01 establishes the framework, login, session, dashboard shell and base UI components. F11 verifies only incremental compatibility needed for the specific operational screens in its accepted tasks. No framework reselection, second frontend app, or duplicate login/session work.
**Depends on:** F10-03. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `docs/plans/mvp/DECISIONS.md`
- Existing F01 dashboard documentation and adapter evidence in `apps/backend` (read-only unless a specific F11 screen is approved)
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** REUSE/RESEARCH — reuse the F01-approved Inertia/React/shadcn-ui foundation; research only incremental page/component compatibility for each later feature. Do not reselect the frontend framework or browser auth. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
**Technical contract:** Reuse the F01 dashboard foundation; reserve only incremental operational page paths when their owning backend phase is accepted.
**Ordered contract integration:**
- [ ] Implement or verify: reuse F01 dashboard shell, route conventions, session and CSRF.
- [ ] Apply and verify: reserve only the incremental Inertia pages/components required by the owning accepted backend phase.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** Reuse F01 framework and page directory; no second frontend app, router or browser token storage. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Use the F01-verified Inertia/Vite asset build commands; do not add a separate frontend build/service unless a later approved technical constraint proves it necessary. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

### F11-02 — Advanced dashboard shell extensions
- [ ] Accepted by orchestrator (PENDING)
**Executability: DEFERRED.** Base frontend bootstrap, standalone login and authenticated dashboard shell are implemented in F01-01/F01-04. This task may add only navigation entries and shared shell adjustments required by accepted later-stage screens.
**Depends on:** F11-01. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- The verified Inertia page directory and shared UI components inside `apps/backend` (exact paths reserved per feature)
- Existing backend route/controller files only when required by the accepted operational screen
- `apps/backend/config/auth.ts`
- `apps/backend/start/routes.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** REUSE — F01 Inertia pages, native web session and CSRF. Research only incremental adapter/component behavior when required; no separate frontend router. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Keep the dashboard served by the existing backend application; do not add a frontend container/service. Extend Docker assets only if a later accepted backend feature requires a verified runtime change.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Extend the existing protected Inertia shell without changing its authentication or introducing a separate REST-backed admin client. No new base login or project-admin navigation.
**Ordered contract integration:**
- [ ] Implement or verify: add only navigation entries required by accepted later-stage screens.
- [ ] Apply and verify: invoke existing server-side Actions through Inertia web controllers.
- [ ] Apply and verify: preserve F01 native session, CSRF and disabled public signup.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** Unauthorized access denied, logout invalidates session. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

### F11-03 — Projects and token dashboard extensions
- [ ] Accepted by orchestrator (PENDING)
**Executability: DEFERRED.** Project CRUD, agent configuration and token issue/rotate/revoke screens are delivered by F01-04/F01-05. F11 must not duplicate them; only later-phase fields or status indicators may be added when their contracts are accepted.
**Depends on:** F11-02. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- verified Inertia page directory inside `apps/backend` (reserve exact page/component paths after owning backend task acceptance)
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** DEFERRED — F01 already owns project CRUD, agent configuration and token management. F11 may add only explicitly accepted later-phase project status/operational fields by reusing existing Inertia pages and Actions; never duplicate F01 screens. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
**Technical contract:** Reuse F01 project/token screens; add only later-phase operational state when a corresponding accepted task requires it.
**Ordered contract integration:**
- [ ] Implement or verify: only later-phase operational fields/screens explicitly assigned to F11 by an accepted upstream task.
- [ ] Apply and verify: reuse existing project pages, Actions and validation; no duplicate project/token CRUD.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** Two projects independent; token not persisted in browser. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

### F11-04 — Evolution and QR screens
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** D09 and F02 contracts must settle exact routes/components, polling and QR state tests. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
**Depends on:** F11-03. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- verified Inertia page directory inside `apps/backend` (reserve exact page/component paths after owning backend task acceptance)
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** REUSE — existing Evolution/QR REST contracts. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
**Technical contract:** Global settings redacted; connectivity test; project account create, QR no-store, status polling, renew/disconnect/reconnect.
**Ordered contract integration:**
- [ ] Implement or verify: Global settings redacted.
- [ ] Apply and verify: connectivity test.
- [ ] Apply and verify: project account create, QR no-store, status polling, renew/disconnect/reconnect.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** QR expires/unknown handled; no credentials in response. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

### F11-05 — Agent, MCP and delegated auth screens
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** D09 and F03/F07 contracts must settle exact routes/components, credential replacement and validation. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
**Depends on:** F11-04. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- verified Inertia page directory inside `apps/backend` (reserve exact page/component paths after owning backend task acceptance)
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** REUSE — existing agent/MCP/auth REST contracts. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
**Technical contract:** Edit agent instructions/model, login URL, MCP endpoint/credential; test/discover; show redacted settings; no tool execute UI.
**Ordered contract integration:**
- [ ] Implement or verify: Edit agent instructions/model, login URL, MCP endpoint/credential.
- [ ] Apply and verify: test/discover.
- [ ] Apply and verify: show redacted settings.
- [ ] Apply and verify: no tool execute UI.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** Config errors visible; secret replacement only; no approval bypass. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

### F11-06 — Conversation and operation views
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** D09/D06 must settle read-view DTOs, pagination filters, response fields and exact frontend/backend paths. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
**Depends on:** F11-05. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- verified Inertia page directory inside `apps/backend` (reserve exact page/component paths after owning backend task acceptance)
- `apps/backend/src/modules/messaging/application/actions/search_conversations.action.ts`
- `apps/backend/src/modules/messaging/application/dtos/search_conversations.dto.ts`
- `apps/backend/tests/unit/messaging/search_conversations.action.spec.ts`
- `apps/backend/src/modules/messaging/application/actions/search_messages.action.ts`
- `apps/backend/src/modules/messaging/application/dtos/search_messages.dto.ts`
- `apps/backend/tests/unit/messaging/search_messages.action.spec.ts`
- `apps/backend/app/controllers/conversations.controller.ts`
- `apps/backend/app/transformers/conversations.resource.ts`
- `apps/backend/start/routes.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — Lucid pagination and existing SearchRepository; reuse REST contracts. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
**Technical contract:** Admin scoped paginated read views, sanitized message/operation status; GET /api/v1/projects/:id/conversations and /:conversationId/messages; no manual replay.
**Ordered contract integration:**
- [ ] Implement or verify: Admin scoped paginated read views, sanitized message/operation status.
- [ ] Apply and verify: GET /api/v1/projects/:id/conversations and /:conversationId/messages.
- [ ] Apply and verify: no manual replay.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. CONTROLLER: authorize route, validate DTO, invoke one Action, serialize via listed Resource; Feature invalid/unauthorized/success. RESOURCE: native transformer, explicit public fields, omit secrets.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** Cross-project denied; no secrets or unbounded lists. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

## Phase acceptance and manual verification
Review all task evidence, run applicable regression, reproduce objective with synthetic fixtures; user performs real E2E only when authorized. Rollback own changes only, migrations reverse dependency order in disposable DB. No phase acceptance without valid evidence and all task checkboxes. Record blockers in HISTORY.
