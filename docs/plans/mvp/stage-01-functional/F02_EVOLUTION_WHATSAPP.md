# F02 — EVOLUTION_WHATSAPP
Stage 1 — controlled functional MVP
## Objective and observable result
Conectar WhatsApp y recibir/enviar texto. Initial state: previous phase F01 accepted. Prerequisite: F01-05. Scope is only the tasks below; later stages excluded. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS, docs/backend/architecture/NAMING_CONVENTIONS.md, DEPENDENCY_RULES.md, TESTING_STRATEGY.md and artifact Quick Contracts relevant to listed files. All new paths proposed; existing config paths verified. No code in planning PR.
## Tasks

### F02-01 — Verificar contrato Evolution
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F01-05. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `docs/plans/mvp/DECISIONS.md`
- `isolated fixture`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — Evolution server version and official API contract. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] Inspect actual deployed version/API docs for instance create/find, QR, state, webhook auth, sendText and media
- [ ] record exact request/response and error mapping before implementation.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
- [ ] Verify independent Evolution Compose joins integration network with unique alias; use configured DNS URL and webhook callback http://ai-gateway:3333/<verified route>; no fixed IP or localhost.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract: Inspect actual deployed version/API docs for instance create/find, QR, state, webhook auth, sendText and media; record exact request/response and error mapping before implementation.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Unverified webhook authentication blocks external exposure. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F02-02 — Servidor global y transporte
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F02-01. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/database/migrations/ — Ace-generated only: evolution_settings (see DATA_MODEL)`
- `apps/backend/src/modules/channels/infrastructure/models/evolution_setting.model.ts`
- `apps/backend/src/modules/channels/infrastructure/repositories/evolution_setting.repository.ts`
- `apps/backend/src/modules/channels/application/actions/update_evolution_settings.action.ts`
- `apps/backend/src/modules/channels/application/dtos/update_evolution_settings.dto.ts`
- `apps/backend/tests/unit/channels/update_evolution_settings.action.spec.ts`
- `apps/backend/src/modules/channels/application/actions/get_evolution_settings.action.ts`
- `apps/backend/src/modules/channels/application/dtos/get_evolution_settings.dto.ts`
- `apps/backend/tests/unit/channels/get_evolution_settings.action.spec.ts`
- `apps/backend/src/modules/channels/application/actions/test_evolution_connection.action.ts`
- `apps/backend/src/modules/channels/application/dtos/test_evolution_connection.dto.ts`
- `apps/backend/tests/unit/channels/test_evolution_connection.action.spec.ts`
- `apps/backend/app/controllers/evolution_settings.controller.ts`
- `apps/backend/app/transformers/evolution_settings.resource.ts`
- `apps/backend/src/modules/channels/infrastructure/clients/evolution.client.ts`
- `apps/backend/start/routes.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — core encryption/config/logger and native HTTP transport suitability; SSRF policy remains Gateway. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] GET/PUT /api/v1/settings/evolution, POST /test
- [ ] admin only
- [ ] singleton
- [ ] encrypted credentials
- [ ] pinned destination, TLS, no redirects, timeout and response cap
- [ ] fixture health check.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
**Technical contract:** GET/PUT /api/v1/settings/evolution, POST /test; admin only; singleton; encrypted credentials; pinned destination, TLS, no redirects, timeout and response cap; fixture health check.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Reject SSRF and duplicate singleton; redacted output. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F02-03 — Aprovisionamiento cuenta
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F02-02. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/database/migrations/ — Ace-generated only: whatsapp_accounts (see DATA_MODEL)`
- `apps/backend/src/modules/channels/infrastructure/models/whatsapp_account.model.ts`
- `apps/backend/src/modules/channels/infrastructure/repositories/whatsapp_account.repository.ts`
- `apps/backend/src/modules/channels/application/actions/create_whatsapp_account.action.ts`
- `apps/backend/src/modules/channels/application/dtos/create_whatsapp_account.dto.ts`
- `apps/backend/tests/unit/channels/create_whatsapp_account.action.spec.ts`
- `apps/backend/src/modules/channels/application/actions/get_whatsapp_account.action.ts`
- `apps/backend/src/modules/channels/application/dtos/get_whatsapp_account.dto.ts`
- `apps/backend/tests/unit/channels/get_whatsapp_account.action.spec.ts`
- `apps/backend/app/controllers/whatsapp_accounts.controller.ts`
- `apps/backend/app/transformers/whatsapp_accounts.resource.ts`
- `apps/backend/start/routes.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** CUSTOM — project-scoped provisioning via Evolution client; Lucid constraints; no provider engine. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] POST/GET /api/v1/projects/:id/whatsapp/account admin
- [ ] integration alias /api/v1/whatsapp/account derives project
- [ ] reserve stable instance before remote create
- [ ] reconcile retry via verified find.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
**Technical contract:** POST/GET /api/v1/projects/:id/whatsapp/account admin; integration alias /api/v1/whatsapp/account derives project; reserve stable instance before remote create; reconcile retry via verified find.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Unique project/instance; timeout unknown not create new instance. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F02-04 — QR y estado
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F02-03. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/src/modules/channels/application/actions/request_whatsapp_qr.action.ts`
- `apps/backend/src/modules/channels/application/dtos/request_whatsapp_qr.dto.ts`
- `apps/backend/tests/unit/channels/request_whatsapp_qr.action.spec.ts`
- `apps/backend/src/modules/channels/application/actions/renew_whatsapp_qr.action.ts`
- `apps/backend/src/modules/channels/application/dtos/renew_whatsapp_qr.dto.ts`
- `apps/backend/tests/unit/channels/renew_whatsapp_qr.action.spec.ts`
- `apps/backend/src/modules/channels/application/actions/get_whatsapp_status.action.ts`
- `apps/backend/src/modules/channels/application/dtos/get_whatsapp_status.dto.ts`
- `apps/backend/tests/unit/channels/get_whatsapp_status.action.spec.ts`
- `apps/backend/src/modules/channels/application/actions/disconnect_whatsapp.action.ts`
- `apps/backend/src/modules/channels/application/dtos/disconnect_whatsapp.dto.ts`
- `apps/backend/tests/unit/channels/disconnect_whatsapp.action.spec.ts`
- `apps/backend/src/modules/channels/application/actions/reconnect_whatsapp.action.ts`
- `apps/backend/src/modules/channels/application/dtos/reconnect_whatsapp.dto.ts`
- `apps/backend/tests/unit/channels/reconnect_whatsapp.action.spec.ts`
- `apps/backend/app/controllers/whatsapp_accounts.controller.ts`
- `apps/backend/app/transformers/whatsapp_accounts.resource.ts`
- `apps/backend/start/routes.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** CUSTOM — QR lifecycle mapping from Evolution; no QR persistence. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] Account suffix /qr,/qr/renew,/status,/disconnect,/reconnect
- [ ] normalize state
- [ ] no-store QR, no invented expiry
- [ ] preserve instance
- [ ] generation rejects stale events.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
**Technical contract:** Account suffix /qr,/qr/renew,/status,/disconnect,/reconnect; normalize state; no-store QR, no invented expiry; preserve instance; generation rejects stale events.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Connected renewal no restart; wrong project 404. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F02-05 — Identidad y recepción durable
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F02-04. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/database/migrations/ — Ace-generated only: channel_identities/conversations/messages (see DATA_MODEL)`
- `apps/backend/src/modules/messaging/infrastructure/models/channel_identity.model.ts`
- `apps/backend/src/modules/messaging/infrastructure/repositories/channel_identity.repository.ts`
- `apps/backend/src/modules/messaging/infrastructure/models/conversation.model.ts`
- `apps/backend/src/modules/messaging/infrastructure/repositories/conversation.repository.ts`
- `apps/backend/src/modules/messaging/infrastructure/models/message.model.ts`
- `apps/backend/src/modules/messaging/infrastructure/repositories/message.repository.ts`
- `apps/backend/src/modules/messaging/application/actions/receive_webhook.action.ts`
- `apps/backend/src/modules/messaging/application/dtos/receive_webhook.dto.ts`
- `apps/backend/tests/unit/messaging/receive_webhook.action.spec.ts`
- `apps/backend/app/controllers/evolution_webhooks.controller.ts`
- `apps/backend/app/transformers/evolution_webhooks.resource.ts`
- `apps/backend/start/routes.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** CUSTOM — trusted webhook mapping and durable dedup using Lucid and selected job facility. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] POST /api/v1/webhooks/evolution
- [ ] verify secret and trusted instance, normalize private inbound text, ignore own/group/unsupported
- [ ] atomic identity/conversation/message insert and durable scheduling D02
- [ ] dedup by provider account/event.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
- [ ] Exercise signed webhook from separate container; verify durable receipt and duplicate rejection across backend recreation.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract: POST /api/v1/webhooks/evolution; verify secret and trusted instance, normalize private inbound text, ignore own/group/unsupported; atomic identity/conversation/message insert and durable scheduling D02; dedup by provider account/event.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** 202 only after durable acceptance; duplicate no new work; bad auth 401; persistence failure 503. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F02-06 — Entrega texto y eventos estado
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F02-05. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/src/modules/messaging/application/actions/send_message.action.ts`
- `apps/backend/src/modules/messaging/application/dtos/send_message.dto.ts`
- `apps/backend/tests/unit/messaging/send_message.action.spec.ts`
- `apps/backend/src/modules/messaging/application/actions/update_delivery_status.action.ts`
- `apps/backend/src/modules/messaging/application/dtos/update_delivery_status.dto.ts`
- `apps/backend/tests/unit/messaging/update_delivery_status.action.spec.ts`
- `apps/backend/src/modules/messaging/infrastructure/models/message.model.ts`
- `apps/backend/src/modules/messaging/infrastructure/repositories/message.repository.ts`
- `apps/backend/src/modules/channels/infrastructure/clients/evolution.client.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** CUSTOM — delivery mapping and uncertain outcome handling using Evolution and Lucid. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] Persist outbound intent before send
- [ ] claim once
- [ ] map provider ID/receipts
- [ ] reconcile connection events against current state
- [ ] uncertain send not blind retry.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
**Technical contract:** Persist outbound intent before send; claim once; map provider ID/receipts; reconcile connection events against current state; uncertain send not blind retry.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Fake provider confirms one send; duplicate receipt harmless; manual real QR/send only authorized. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

## Phase acceptance and manual verification
Orchestrator reviews each task and phase regression; reproduce observable result above using isolated fixtures, verify negative cases and schema constraints. Real providers only user-authorized. No phase accepted until all task checkboxes and evidence are valid. Rollback own changes only; migrations reverse dependency order in disposable DB. Record blockers in HISTORY.
