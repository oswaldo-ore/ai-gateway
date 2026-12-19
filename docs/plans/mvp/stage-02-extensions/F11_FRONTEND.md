# F11 — FRONTEND
Stage 2
## Objective and observable result
Admin configures project from browser. Initial state: previous phase accepted; prerequisite F10-03. Scope only listed tasks; no future channels or external business logic. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS and applicable architecture NAMING_CONVENTIONS, DEPENDENCY_RULES, TESTING_STRATEGY and artifact Quick Contracts. Proposed paths subject to compatibility gates.
## Tasks

### F11-01 — Framework and browser auth gate
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F10-03. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `docs/plans/mvp/DECISIONS.md`
- `apps/frontend/README.md`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] Evaluate existing empty workspace, native Tuyau compatibility, framework, session/CSRF/CORS
- [ ] obtain approval to update frontend architecture and root AGENTS before code.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
**Technical contract:** Evaluate existing empty workspace, native Tuyau compatibility, framework, session/CSRF/CORS; obtain approval to update frontend architecture and root AGENTS before code.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** No framework assumption; no browser secret storage by default. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

### F11-02 — Frontend bootstrap and login
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F11-01. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `apps/frontend/package.json`
- `package-lock.json`
- `apps/frontend/src/ (bounded discovery)`
- `apps/backend/config/auth.ts`
- `apps/backend/start/routes.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] Implement approved framework, native admin login/logout, protected navigation, session expiry
- [ ] use existing REST contract
- [ ] no public signup.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
**Technical contract:** Implement approved framework, native admin login/logout, protected navigation, session expiry; use existing REST contract; no public signup.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** Unauthorized access denied, logout invalidates session. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

### F11-03 — Projects and tokens screens
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F11-02. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `apps/frontend/src/ (reserve exact routes/components after F11-01)`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] List/create/update/activate projects, config and token rotate/revoke
- [ ] one-time token display
- [ ] validation and loading/error states.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
**Technical contract:** List/create/update/activate projects, config and token rotate/revoke; one-time token display; validation and loading/error states.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** Two projects independent; token not persisted in browser. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

### F11-04 — Evolution and QR screens
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F11-03. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `apps/frontend/src/ (reserve exact routes/components after F11-01)`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] Global settings redacted
- [ ] connectivity test
- [ ] project account create, QR no-store, status polling, renew/disconnect/reconnect.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
**Technical contract:** Global settings redacted; connectivity test; project account create, QR no-store, status polling, renew/disconnect/reconnect.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** QR expires/unknown handled; no credentials in response. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

### F11-05 — Agent, MCP and delegated auth screens
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F11-04. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `apps/frontend/src/ (reserve exact routes/components after F11-01)`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] Edit agent instructions/model, login URL, MCP endpoint/credential
- [ ] test/discover
- [ ] show redacted settings
- [ ] no tool execute UI.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
**Technical contract:** Edit agent instructions/model, login URL, MCP endpoint/credential; test/discover; show redacted settings; no tool execute UI.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** Config errors visible; secret replacement only; no approval bypass. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

### F11-06 — Conversation and operation views
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F11-05. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `apps/frontend/src/ (reserve exact routes/components after F11-01)`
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
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] Admin scoped paginated read views, sanitized message/operation status
- [ ] GET /api/v1/projects/:id/conversations and /:conversationId/messages
- [ ] no manual replay.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
**Technical contract:** Admin scoped paginated read views, sanitized message/operation status; GET /api/v1/projects/:id/conversations and /:conversationId/messages; no manual replay.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** Cross-project denied; no secrets or unbounded lists. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

## Phase acceptance and manual verification
Review all task evidence, run applicable regression, reproduce objective with synthetic fixtures; user performs real E2E only when authorized. Rollback own changes only, migrations reverse dependency order in disposable DB. No phase acceptance without valid evidence and all task checkboxes. Record blockers in HISTORY.
