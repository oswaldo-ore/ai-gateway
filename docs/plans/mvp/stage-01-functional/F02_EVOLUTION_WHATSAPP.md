# F02 — EVOLUTION_WHATSAPP
Stage 1 — controlled functional MVP
## Objective and observable result
Conectar cuentas WhatsApp de proyectos autenticados, recibir/enviar texto y eventos de conexión. F01 aceptada; prerequisite F01-05. F02 es backend REST + integración Evolution; no crea páginas, dashboard, formularios ni frontend. Gateway es independiente y multiproyecto: administra Evolution y expone contratos REST normalizados. Los consumidores implementan su UI y reglas de negocio. Scope: las seis tareas siguientes; fases posteriores excluidas. Ver [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Leer AGENTS y Quick Contracts pertinentes. No código en esta actualización documental.

## Responsabilidad normativa y separación de APIs
- Gateway autentica consumidores con Bearer `PROJECT_TOKEN` F01-05 y deriva `project_id` exclusivamente del principal autenticado. Rutas de integración no aceptan `project_id`/`project_key` en path, query ni body. Cuenta ajena al tenant responde 404 sin revelar existencia.
- Evolution es configuración global singleton. Solo administrador Gateway, mediante el mecanismo existente, administra settings por API F02-02. `PROJECT_TOKEN` no administra configuración global.
- API de integración, protegida por `PROJECT_TOKEN`, opera solo sobre cuentas/mensajes del proyecto autenticado. Gateway llama a Evolution; consumidores no se conectan directamente ni reciben credenciales, IDs remotos, payloads nativos o errores internos.
- Gateway administra aprovisionamiento, binding cuenta-instancia, QR, estados normalizados, mensajes, webhooks, deduplicación y persistencia. Consumidores controlan UI y reglas de negocio. No introducir lógica de un consumidor particular.
- F02 no crea Inertia pages, React components, dashboard WhatsApp, formularios ni interfaz de conversaciones. El dashboard administrativo existente pertenece a F01; F02 solo añade backend.
- API administrativa y API de integración son fronteras distintas; no exponer settings globales a proyectos ni operaciones de cuenta al administrador global.

## Auditoría de referencia: `oswaldo-ore/gateway`
Se revisó `main` como referencia de comportamiento, no autoridad arquitectónica. NestJS/TypeScript + Prisma no es directamente compatible con AdonisJS/Lucid ni debe copiarse en bloque.

| Capacidad | Evidencia en Gateway existente | Pruebas/evidencia | Disposición para ai-gateway |
|---|---|---|---|
| Configuración global Evolution | `docs/flows/PROJECT_SETUP_AND_WHATSAPP.md`; `src/modules/messaging/domain/models/channel-provider-server.model.ts`; `src/modules/messaging/infrastructure/persistence/prisma-channel-provider-server.repository.ts`; `src/modules/messaging/infrastructure/http/controllers/provider-server.controller.ts`; `src/modules/messaging/application/actions/register-provider-server.action.ts`; `src/modules/messaging/application/actions/list-provider-servers.action.ts` | Docs especifican alta global, secretos write-only y lectura redactada; pruebas registry | Reutilizar concepto de configuración global/secretos cifrados. Adaptar al singleton `evolution_settings`; no agregar registry/tabla sin aprobación. |
| Cliente/provisionamiento Evolution | `src/modules/messaging/infrastructure/adapters/evolution/evolution.provider.ts`; `src/modules/messaging/application/ports/instance-provider.port.ts` | `test/contract/providers/evolution.contract.spec.ts`; `evolution-instance-registry.contract.spec.ts` | Reutilizar hallazgos create/find idempotente y reconciliación; adaptar cliente AdonisJS y versión verificada en F02-01. |
| Cuenta y aislamiento | `src/modules/messaging/domain/models/channel-account.model.ts`; `src/modules/messaging/infrastructure/persistence/prisma-channel-account.repository.ts`; `src/modules/messaging/infrastructure/http/controllers/channel-account.controller.ts` | `test/e2e/channel-account.e2e-spec.ts` con fixtures | Reutilizar ID estable, lookup scoped, reserva/idempotencia, unicidad de instancia y generation fencing. Eliminar `:key`; tenant del principal F01-05. |
| QR/estado/ciclo de vida | `src/modules/messaging/infrastructure/http/controllers/channel-account.controller.ts`; `src/modules/messaging/infrastructure/adapters/evolution/evolution.provider.ts`; `src/modules/messaging/infrastructure/http/resources/channel-account-qr.resource.ts`, `channel-account-status.resource.ts`, `channel-account-lifecycle.resource.ts` | `test/contract/providers/evolution-qr.contract.spec.ts`; account E2E fixture | Reutilizar no-store, estados normalizados, renovar/reconectar misma instancia y rechazar eventos obsoletos. Confirmar en F02-01. |
| Mensajería saliente | `src/modules/messaging/application/actions/send-message.action.ts`; `src/modules/messaging/infrastructure/http/controllers/message.controller.ts`; `src/modules/messaging/infrastructure/persistence/prisma-message.repository.ts` | `test/integration/message-rest-delivery.int-spec.ts`; provider tests | Reutilizar persistencia previa al envío, idempotency key, ID remoto y resultado incierto; adaptar tenant/Lucid. Importante: el `MessageController` actual protege send/read con tokens globales `SERVICE_TOKEN_MESSAGING`/`SERVICE_TOKEN_READ`, no con token por proyecto; conservar las rutas no significa conservar esa autenticación. |
| Webhooks/eventos | `src/modules/messaging/application/actions/receive-webhook.action.ts`; `src/modules/messaging/infrastructure/http/controllers/webhook.controller.ts`; `src/modules/messaging/infrastructure/adapters/evolution/evolution.provider.ts` | Provider contract e integration fixtures | Reutilizar raw-body verification, resolución por instancia, normalización y dedup. No asumir soporte nativo del header/HMAC custom. |
| Auth multitenant | `src/shared/infrastructure/http/api.common.ts` (`ServiceTokenGuard`, `ServiceProject`); repositorio de cuentas | Account E2E prueba scoping | Guard antiguo exige token + `:key` y scopes legacy: incompatible con F01-05. Adaptar a principal derivado del token; sin tenant libre. |
| SSRF/transporte | `src/shared/infrastructure/composition/mcp-provider-server-security.ts`; `src/shared/application/types/provider-server-security.port.ts`; `src/modules/mcp/infrastructure/security/mcp-ssrf-policy.ts` (MCP policy reused by provider-server adapter; coupling must be re-evaluated, not copied) | Fetch sintético; no prueba integración Adonis | Reutilizar requisitos, no código. F02-01/02 debe probar HTTPS, destino autorizado, DNS/IP pinning, redirects bloqueados, timeout/límites y errores seguros. |
| Persistencia | `prisma/schema.prisma` (`ChannelAccount`, `ChannelProviderServer`, `Message`); repositorios Prisma | E2E/integration fixtures; guía dice que integraciones opcionales PostgreSQL/Redis/Evolution no se ejecutaron | Traducir constraints requeridos a DATA_MODEL/Lucid. FKs compuestas y unicidad remota; no migrar modelos Prisma/tablas legacy. |

Límites: `docs/references/evolution-api-openapi-v2.json` declara OpenAPI 2.1.1; guía de referencia menciona Evolution 2.3.5 para QA. Ninguno prueba la versión desplegada aquí. Tests mayormente sintéticos; integraciones opcionales PostgreSQL/Redis/Evolution no ejecutadas. F02-01 sigue obligatoria: no asumir rutas, payloads, auth webhook ni transporte sin evidencia version-matched. NestJS, Prisma, Zod, Redis y provider-server model no quedan aprobados para AdonisJS/Lucid.

## Contratos REST y rutas
- API administrativa global: conservar `GET/PUT /api/v1/settings/evolution` y `POST /api/v1/settings/evolution/test`, sujetos a F02-01 y guard admin existente. Solo una configuración global.
- API de integración: operaciones de cuentas/mensajes sin selector de proyecto. Base `/api/v1/whatsapp/accounts` con subrecursos QR/status/disconnect/reconnect; mensajes mediante recursos REST previstos. Todas requieren F01-05 Bearer `PROJECT_TOKEN`; tenant del principal. Métodos/payloads/errores definitivos sujetos a F02-01.
- Webhook Evolution: autenticación proveedor, no `PROJECT_TOKEN`; resolver cuenta por binding remoto verificado, nunca `project_id` del evento.
- No agregar aliases legacy, rutas project-key, OAuth, otro token ni segundo frontend.
## Tasks

### F02-01 — Verificar contrato Evolution
- [ ] Accepted by orchestrator (PENDING)
**Executability: RESEARCH.** Compare actual deployed Evolution API/version and official matching docs, including supported webhook authentication and instance lookup semantics; isolated fixture captures exact routes, headers, bodies, statuses and event IDs. Reject unverified authentication or unsafe transport. Owner approves contract; update F02-02–06 and F10-01.
**Depends on:** F01-05. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `docs/plans/mvp/DECISIONS.md`
- `isolated fixture`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — Evolution server version and official API contract. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Verify independent Evolution Compose joins integration network with unique alias; use configured DNS URL and webhook callback http://ai-gateway:3333/<verified route>; no fixed IP or localhost.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Inspect actual deployed version/API docs for instance create/find, QR, state, webhook authentication and text send; record exact request/response/error mapping. Media/audio remain F10 and are not part of F02.
**Ordered contract integration:**
- [ ] Implement or verify: inspect actual deployed version/API docs for instance create/find, QR, state, webhook authentication and text send; record exact request/response/error mapping. Media/audio remain F10.
- [ ] Apply and verify: record exact request/response and error mapping before implementation.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Unverified webhook authentication blocks external exposure. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F02-02 — Servidor global y transporte
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** F02-01 must settle transport signatures, exact settings/test route, credential replacement semantics, destination authorization and redacted response. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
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
**Technical contract:** conservar `GET/PUT /api/v1/settings/evolution` y `POST /api/v1/settings/evolution/test`; solo administrador Gateway mediante mecanismo existente; singleton; credenciales cifradas/write-only; HTTPS, validación de destino/DNS pinning, redirects denegados, timeout/respuesta acotados y errores sanitizados. No usa `PROJECT_TOKEN` ni administra cuentas.
**Ordered contract integration:**
- [ ] Implement or verify: GET/PUT /api/v1/settings/evolution and POST /api/v1/settings/evolution/test.
- [ ] Apply and verify: admin only.
- [ ] Apply and verify: singleton.
- [ ] Apply and verify: encrypted credentials.
- [ ] Apply and verify: pinned destination, TLS, no redirects, timeout and response cap.
- [ ] Apply and verify: fixture health check.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. CONTROLLER: authorize route, validate DTO, invoke one Action, serialize via listed Resource; Feature invalid/unauthorized/success. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic. RESOURCE: native transformer, explicit public fields, omit secrets. CLIENT: external protocol transport only, bounded requests and mapped errors; no use-case orchestration.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Reject SSRF and duplicate singleton; redacted output. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F02-03 — Aprovisionamiento cuenta
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** F02-01 must settle instance naming, remote create/find contract and state transitions; specify DTO/response and transaction before remote call. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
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
**Technical contract:** `POST /api/v1/whatsapp/accounts` para aprovisionar y `GET /api/v1/whatsapp/accounts/:accountId` para consultar una cuenta; sin project ID/key en path, query o body. Requiere F01-05 `PROJECT_TOKEN`; deriva proyecto del principal y verifica que esté activo. Reserva identidad estable antes de crear instancia; reconcilia reintentos con lookup verificado; impone unicidad de instancia remota y lectura scoped. No hay alias global-admin.
**Ordered contract integration:**
- [ ] Implement or verify: POST /api/v1/whatsapp/accounts and GET /api/v1/whatsapp/accounts/:accountId using the authenticated PROJECT_TOKEN principal; no project selector.
- [ ] Apply and verify: remove project_id/project_key selectors from path, query and body; tenant comes only from the authenticated principal.
- [ ] Apply and verify: reserve stable instance before remote create.
- [ ] Apply and verify: reconcile retry via verified find.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. CONTROLLER: authorize route, validate DTO, invoke one Action, serialize via listed Resource; Feature invalid/unauthorized/success. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic. RESOURCE: native transformer, explicit public fields, omit secrets.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Unique project/instance; timeout unknown not create new instance. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F02-04 — QR y estado
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** F02-01 must settle HTTP methods, QR response/expiry, status mapping, generation evidence and reconnect/renew transitions. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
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
**Technical contract:** `/api/v1/whatsapp/accounts/:accountId/qr`, `/qr/renew`, `/status`, `/disconnect`, `/reconnect`; Bearer de proyecto y cuenta dentro del tenant autenticado. Normalizar estado; QR `Cache-Control: no-store`; no inventar expiración; conservar instancia; generation fencing rechaza eventos obsoletos. Calls/status sujetos a F02-01.
**Ordered contract integration:**
- [ ] Implement or verify: Account suffix /qr,/qr/renew,/status,/disconnect,/reconnect.
- [ ] Apply and verify: normalize state.
- [ ] Apply and verify: no-store QR, no invented expiry.
- [ ] Apply and verify: preserve instance.
- [ ] Apply and verify: generation rejects stale events.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. CONTROLLER: authorize route, validate DTO, invoke one Action, serialize via listed Resource; Feature invalid/unauthorized/success. RESOURCE: native transformer, explicit public fields, omit secrets.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Connected renewal no restart; wrong project 404. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F02-05 — Identidad y recepción durable
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** D02 selected pg-boss 12.43.0: persist receipt/dedup and enqueue in the same Lucid transaction; ACK only after commit. F02-01 and pre-dispatch review must settle webhook auth/event schema, dedup key, ignored event response, exact repository methods and integration paths.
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
- [ ] Exercise signed webhook from separate container; verify durable receipt and duplicate rejection across backend recreation.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** `POST /api/v1/webhooks/evolution`, autenticado por proveedor. Verificar raw body según F02-01; resolver instancia conocida a cuenta persistida y derivar proyecto desde esa relación, nunca de campos tenant del webhook. Normalizar texto privado y eventos conexión/entrega; ignorar self/group/unsupported. Persistir receipt/dedup y mensaje/identidad/conversación atómicamente; scheduling D02 solo donde aplique; dedup por cuenta + ID estable.
**Ordered contract integration:**
- [ ] Implement or verify: POST /api/v1/webhooks/evolution.
- [ ] Apply and verify: verify secret and trusted instance, normalize private inbound text, ignore own/group/unsupported.
- [ ] Apply and verify: atomic identity/conversation/message insert and durable scheduling D02.
- [ ] Apply and verify: dedup by provider account/event.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. CONTROLLER: authorize route, validate DTO, invoke one Action, serialize via listed Resource; Feature invalid/unauthorized/success. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic. RESOURCE: native transformer, explicit public fields, omit secrets.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** 202 only after durable acceptance; duplicate no new work; bad auth 401; persistence failure 503. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F02-06 — Entrega texto y eventos estado
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** F02-01/D02 must settle send/receipt signatures, claim/result transitions, uncertain status and retry rules. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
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
**Technical contract:** conservar los recursos REST existentes y compatibles `POST /api/v1/messages/send` y `GET /api/v1/messages/:messageId` (confirmar request/response/error contract con evidencia F02-01). No añadir selector tenant a estas rutas. Requiere F01-05 Bearer `PROJECT_TOKEN`; tenant del principal autenticado. Validar pertenencia de cuenta. Persistir intención antes de dispatch; idempotency key; claim único; mapear ID remoto/receipts; reconciliar estado; no reintentar envío incierto a ciegas. Respuesta normalizada, nunca payload Evolution.
**Ordered contract integration:**
- [ ] Implement or verify: Persist outbound intent before send.
- [ ] Apply and verify: claim once.
- [ ] Apply and verify: map provider ID/receipts.
- [ ] Apply and verify: reconcile connection events against current state.
- [ ] Apply and verify: uncertain send not blind retry.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic. CLIENT: external protocol transport only, bounded requests and mapped errors; no use-case orchestration.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Fake provider confirma un envío; receipt duplicado inocuo; proyecto A no lee/envía con cuenta o mensaje de B; token inválido/proyecto inactivo rechazado; sin secretos ni internals en respuestas. QR/envío real solo con autorización explícita. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

## Phase acceptance and manual verification
Orchestrator reviews each task and phase regression; reproduce observable result above using isolated fixtures, verify negative cases and schema constraints. Real providers only user-authorized. No phase accepted until all task checkboxes and evidence are valid. Rollback own changes only; migrations reverse dependency order in disposable DB. Record blockers in HISTORY.
