# F02 — EVOLUTION_WHATSAPP
Stage 1 — controlled functional MVP
## Objective and observable result
Provide REST services for authenticated projects to provision and operate WhatsApp accounts, exchange text messages, and receive connection events through Evolution API. F01 is accepted; prerequisite: F01-05. F02 is a backend-only REST and Evolution integration phase. It does not create pages, dashboards, forms, or frontend components. AI Gateway is an independent multiproject service: it owns the Evolution integration and exposes normalized REST contracts. Consumer projects implement their own interfaces and business rules. Scope is limited to the six tasks below; later phases are excluded. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), and [decisions](../DECISIONS.md). Follow AGENTS.md and the applicable Quick Contracts. This is a documentation-only update; no implementation is authorized.

## Normative responsibility and API separation
- Gateway authenticates consumer projects with the F01-05 Bearer `PROJECT_TOKEN` and derives `project_id` exclusively from the authenticated principal. Project integration routes MUST NOT accept `project_id` or `project_key` in the path, query, or body. A reference to an account owned by another tenant returns 404 without disclosing its existence.
- Evolution configuration is global and singleton. Only an authenticated Gateway administrator, using the existing administrative authentication mechanism, may manage it through the F02-02 administrative API. `PROJECT_TOKEN` cannot administer global provider settings.
- The project integration API, protected by `PROJECT_TOKEN`, operates only on accounts and messages belonging to the authenticated project. Gateway calls Evolution; consumers do not connect to Evolution directly and never receive provider credentials, remote IDs, native payloads, or internal provider errors.
- Gateway owns remote provisioning, account-to-instance binding, QR lifecycle, normalized connection states, message transport, webhook handling, deduplication, and persistence. Consumer projects own their user experience, presentation, and business rules. No consumer-specific business logic belongs in Gateway.
- F02 creates no Inertia pages, React components, WhatsApp dashboard, account forms, or conversation interface. The existing Gateway administrative dashboard belongs to F01; F02 adds backend services only.
- The administrative API and project integration API are separate trust boundaries. Global settings must not be exposed through project routes, and project account operations must not be exposed through global-administration routes.
- Gateway autentica consumidores con Bearer `PROJECT_TOKEN` F01-05 y deriva `project_id` exclusivamente del principal autenticado. Rutas de integración no aceptan `project_id`/`project_key` en path, query ni body. Cuenta ajena al tenant responde 404 sin revelar existencia.
- Evolution es configuración global singleton. Solo administrador Gateway, mediante el mecanismo existente, administra settings por API F02-02. `PROJECT_TOKEN` no administra configuración global.
- API de integración, protegida por `PROJECT_TOKEN`, opera solo sobre cuentas/mensajes del proyecto autenticado. Gateway llama a Evolution; consumidores no se conectan directamente ni reciben credenciales, IDs remotos, payloads nativos o errores internos.
- Gateway administra aprovisionamiento, binding cuenta-instancia, QR, estados normalizados, mensajes, webhooks, deduplicación y persistencia. Consumidores controlan UI y reglas de negocio. No introducir lógica de un consumidor particular.
- F02 no crea Inertia pages, React components, dashboard WhatsApp, formularios ni interfaz de conversaciones. El dashboard administrativo existente pertenece a F01; F02 solo añade backend.
- API administrativa y API de integración son fronteras distintas; no exponer settings globales a proyectos ni operaciones de cuenta al administrador global.

## Reference implementation audit: `oswaldo-ore/gateway`
The `main` branch was inspected as a behavioral reference, not as the architectural authority. Its NestJS/TypeScript + Prisma implementation is not directly compatible with AdonisJS/Lucid and must not be copied wholesale.
Se revisó `main` como referencia de comportamiento, no autoridad arquitectónica. NestJS/TypeScript + Prisma no es directamente compatible con AdonisJS/Lucid ni debe copiarse en bloque.

| Capability | Evidence in existing Gateway | Tests/evidence | Disposition for ai-gateway |
|---|---|---|---|
| Global Evolution configuration | `docs/flows/PROJECT_SETUP_AND_WHATSAPP.md`; `src/modules/messaging/domain/models/channel-provider-server.model.ts`; `src/modules/messaging/infrastructure/persistence/prisma-channel-provider-server.repository.ts`; `src/modules/messaging/infrastructure/http/controllers/provider-server.controller.ts`; `src/modules/messaging/application/actions/register-provider-server.action.ts`; `src/modules/messaging/application/actions/list-provider-servers.action.ts` | Documentation describes global registration, write-only secrets, and redacted reads; registry contract tests exist. | Reuse the global-configuration and encrypted-secret concepts. Adapt them to the approved `evolution_settings` singleton; do not add a registry/table without owner approval. |
| Evolution client and provisioning | `src/modules/messaging/infrastructure/adapters/evolution/evolution.provider.ts`; `src/modules/messaging/application/ports/instance-provider.port.ts` | `test/contract/providers/evolution.contract.spec.ts`; `evolution-instance-registry.contract.spec.ts` | Reuse verified create/find idempotency and reconciliation behavior; adapt it to an AdonisJS client and the exact version verified in F02-01. |
| Account ownership and tenant isolation | `src/modules/messaging/domain/models/channel-account.model.ts`; `src/modules/messaging/infrastructure/persistence/prisma-channel-account.repository.ts`; `src/modules/messaging/infrastructure/http/controllers/channel-account.controller.ts` | `test/e2e/channel-account.e2e-spec.ts` uses fixtures. | Reuse stable account IDs, tenant-scoped lookup, reservation/idempotency, remote-instance uniqueness, and generation fencing. Remove the `:key` tenant selector; derive tenant identity from the F01-05 principal. |
| QR, status, and lifecycle | `src/modules/messaging/infrastructure/http/controllers/channel-account.controller.ts`; `src/modules/messaging/infrastructure/adapters/evolution/evolution.provider.ts`; `src/modules/messaging/infrastructure/http/resources/channel-account-qr.resource.ts`, `channel-account-status.resource.ts`, `channel-account-lifecycle.resource.ts` | `test/contract/providers/evolution-qr.contract.spec.ts`; account E2E fixture. | Reuse no-store QR handling, normalized states, renewal/reconnection on the same instance, and stale-event rejection. Confirm exact provider semantics in F02-01. |
| Outbound messaging | `src/modules/messaging/application/actions/send-message.action.ts`; `src/modules/messaging/infrastructure/http/controllers/message.controller.ts`; `src/modules/messaging/infrastructure/persistence/prisma-message.repository.ts` | `test/integration/message-rest-delivery.int-spec.ts`; provider contract tests. | Reuse persist-before-send, idempotency keys, remote message IDs, and uncertain-outcome handling; adapt tenant scoping and persistence to Lucid. Important: the existing `MessageController` protects send/read with global `SERVICE_TOKEN_MESSAGING`/`SERVICE_TOKEN_READ` tokens, not per-project tokens. Retaining compatible routes does not mean retaining that authentication model. |
| Webhooks and inbound events | `src/modules/messaging/application/actions/receive-webhook.action.ts`; `src/modules/messaging/infrastructure/http/controllers/webhook.controller.ts`; `src/modules/messaging/infrastructure/adapters/evolution/evolution.provider.ts` | Provider contract and integration fixtures. | Reuse raw-body verification, instance-based account resolution, normalization, and deduplication. Do not assume Evolution natively supports the custom header/HMAC scheme. |
| Multitenant authentication | `src/shared/infrastructure/http/api.common.ts` (`ServiceTokenGuard`, `ServiceProject`); account repository | Account E2E covers project scoping. | The legacy guard requires a token plus `:key` in the URL and legacy scopes; it is incompatible with F01-05. Adapt authentication to a principal derived from the token, with no caller-supplied tenant selector. |
| SSRF and transport security | `src/shared/infrastructure/composition/mcp-provider-server-security.ts`; `src/shared/application/types/provider-server-security.port.ts`; `src/modules/mcp/infrastructure/security/mcp-ssrf-policy.ts` (MCP policy is reused by the provider-server adapter; this coupling must be re-evaluated, not copied) | Synthetic fetch tests; these do not prove AdonisJS integration. | Reuse security requirements, not code. F02-01/02 must verify HTTPS, authorized destinations, DNS/IP pinning, redirect denial, timeouts/response limits, and safe error mapping. |
| Persistence and remote-instance uniqueness | `prisma/schema.prisma` (`ChannelAccount`, `ChannelProviderServer`, `Message`); Prisma repositories | E2E/integration fixtures; the reference guide states that optional PostgreSQL/Redis/Evolution integration scenarios were not run. | Translate only required constraints into the approved DATA_MODEL and Lucid implementation. Composite tenant FKs and remote-instance uniqueness are required; do not migrate Prisma models or legacy tables. |

Audit limitations: `docs/references/evolution-api-openapi-v2.json` declares OpenAPI 2.1.1, while the reference flow mentions Evolution 2.3.5 for manual QA. Neither establishes the version deployed for this repository. The reference tests are mostly synthetic, and optional PostgreSQL/Redis/Evolution integration scenarios were not run. F02-01 therefore remains mandatory: do not assume routes, payloads, webhook authentication, or transport behavior without version-matched evidence. NestJS, Prisma, Zod, Redis, and the provider-server model are not automatically approved for AdonisJS/Lucid.

## REST contracts and routes
- Global administrative API: preserve `GET/PUT /api/v1/settings/evolution` and `POST /api/v1/settings/evolution/test`, subject to F02-01 evidence and the existing administrator guard. These routes manage one global provider configuration only.
- Project integration API: expose account and messaging operations without a project selector. Account resources use `/api/v1/whatsapp/accounts` and account-ID subresources for QR/status/disconnect/reconnect; messaging uses the existing compatible REST resources. Every project route requires the F01-05 Bearer `PROJECT_TOKEN`; tenant identity comes from the authenticated principal. Final methods, payloads, and error contracts remain subject to F02-01 evidence.
- Evolution webhook: provider-authenticated, not authenticated with `PROJECT_TOKEN`; resolve the account through a verified remote-instance binding, never through a `project_id` in the event.
- Do not add legacy aliases, project-key routes, OAuth, another token type, or a second frontend.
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

### F02-02 — Global provider configuration and transport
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
**Technical contract:** preserve `GET/PUT /api/v1/settings/evolution` and `POST /api/v1/settings/evolution/test`; restrict them to authenticated Gateway administrators using the existing mechanism; maintain one global singleton; encrypt credentials and use write-only secret updates; enforce HTTPS, destination validation/DNS pinning, redirect denial, bounded timeouts/responses, and sanitized errors. These routes do not use `PROJECT_TOKEN` and do not administer project accounts.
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

### F02-03 — Project WhatsApp account provisioning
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
**Technical contract:** use `POST /api/v1/whatsapp/accounts` to provision an account and `GET /api/v1/whatsapp/accounts/:accountId` to retrieve it. Do not accept a project ID/key in the path, query, or body. Require the F01-05 `PROJECT_TOKEN`; derive the project from the authenticated principal and verify that it is active. Reserve a stable identity before remote instance creation; reconcile retries through a verified lookup; enforce remote-instance uniqueness and tenant-scoped reads. Do not add a global-administrator alias for project account operations.
**Ordered contract integration:**
- [ ] Implement or verify: POST /api/v1/whatsapp/accounts and GET /api/v1/whatsapp/accounts/:accountId using the authenticated PROJECT_TOKEN principal; no project selector.
- [ ] Apply and verify: remove project_id/project_key selectors from path, query and body; tenant comes only from the authenticated principal.
- [ ] Apply and verify: reserve stable instance before remote create.
- [ ] Apply and verify: reconcile retry via verified find.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. CONTROLLER: authorize route, validate DTO, invoke one Action, serialize via listed Resource; Feature invalid/unauthorized/success. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic. RESOURCE: native transformer, explicit public fields, omit secrets.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Unique project/instance; timeout unknown not create new instance. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F02-04 — QR and connection status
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
**Technical contract:** use `/api/v1/whatsapp/accounts/:accountId/qr`, `/qr/renew`, `/status`, `/disconnect`, and `/reconnect`; require the project Bearer token and resolve the account within the authenticated tenant. Normalize connection states; return QR responses with `Cache-Control: no-store`; do not invent QR expiry; preserve the remote instance; use generation fencing to reject stale events. Exact provider calls and status mappings remain subject to F02-01.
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

### F02-05 — Identity and durable inbound event acceptance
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
**Technical contract:** receive provider-authenticated events at `POST /api/v1/webhooks/evolution`. Verify the raw request body according to the F02-01-approved contract; resolve a known remote instance to its persisted account and derive the owning project from that relationship, never from tenant fields in the webhook. Normalize private inbound text and connection/delivery events; safely ignore self, group, and unsupported events. Persist the event receipt/deduplication record and message/identity/conversation changes atomically; use D02 durable scheduling where applicable; deduplicate by account plus a stable provider event/message ID.
**Ordered contract integration:**
- [ ] Implement or verify: POST /api/v1/webhooks/evolution.
- [ ] Apply and verify: verify secret and trusted instance, normalize private inbound text, ignore own/group/unsupported.
- [ ] Apply and verify: atomic identity/conversation/message insert and durable scheduling D02.
- [ ] Apply and verify: dedup by provider account/event.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. CONTROLLER: authorize route, validate DTO, invoke one Action, serialize via listed Resource; Feature invalid/unauthorized/success. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic. RESOURCE: native transformer, explicit public fields, omit secrets.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** 202 only after durable acceptance; duplicate no new work; bad auth 401; persistence failure 503. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F02-06 — Text delivery and message/connection status events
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
**Technical contract:** preserve the existing compatible REST resources `POST /api/v1/messages/send` and `GET /api/v1/messages/:messageId` (verify their request/response/error contracts against F02-01 evidence). Do not add a tenant selector to these routes. Require the F01-05 Bearer `PROJECT_TOKEN`; derive the tenant from the authenticated principal. Verify account ownership. Persist outbound intent before dispatch; require an idempotency key; claim each send once; map remote message IDs and delivery receipts; reconcile status; never blindly retry an uncertain send. Return normalized responses, never raw Evolution payloads.
**Ordered contract integration:**
- [ ] Implement or verify: Persist outbound intent before send.
- [ ] Apply and verify: claim once.
- [ ] Apply and verify: map provider ID/receipts.
- [ ] Apply and verify: reconcile connection events against current state.
- [ ] Apply and verify: uncertain send not blind retry.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic. CLIENT: external protocol transport only, bounded requests and mapped errors; no use-case orchestration.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** a fake provider confirms exactly one send; duplicate receipts are harmless; project A cannot read or send through project B's account/message; invalid tokens and inactive projects are rejected; responses contain no secrets or provider internals. Real QR/send checks require explicit owner authorization. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

## Phase acceptance and manual verification
Orchestrator reviews each task and phase regression; reproduce observable result above using isolated fixtures, verify negative cases and schema constraints. Real providers only user-authorized. No phase accepted until all task checkboxes and evidence are valid. Rollback own changes only; migrations reverse dependency order in disposable DB. Record blockers in HISTORY.
