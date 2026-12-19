# F02 — EVOLUTION_WHATSAPP
Stage 1 — controlled functional MVP
## Objective and observable result
Provide REST services for authenticated projects to provision and operate WhatsApp accounts, exchange text messages, and receive connection events through Evolution API. F01 is accepted; prerequisite: F01-05. F02's provider integration remains backend REST and Evolution work. One narrowly scoped administrative subtask, F02-07, adds a read/operate WhatsApp accounts view to the existing Inertia dashboard; it does not create a conversation interface or a second frontend. AI Gateway is an independent multiproject service: it owns the Evolution integration and exposes normalized REST contracts. Consumer projects implement their own interfaces and business rules. Scope is limited to the six backend tasks and the separately scoped administrative WhatsApp listing subtask F02-07; later phases are excluded. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), and [decisions](../DECISIONS.md). Follow AGENTS.md and the applicable Quick Contracts. This is a documentation-only update; no implementation is authorized.

## Normative responsibility and API separation
- Gateway authenticates consumer projects with the F01-05 Bearer `PROJECT_TOKEN` and derives `project_id` exclusively from the authenticated principal. Project integration routes MUST NOT accept `project_id` or `project_key` in the path, query, or body. A reference to an account owned by another tenant returns 404 without disclosing its existence.
- Evolution URL and API key are supplied through the AI Gateway backend environment; no database settings table or admin settings API exists. Use the existing `APP_URL` to build the externally reachable Gateway webhook callback URL.
- The project integration API, protected by `PROJECT_TOKEN`, operates only on accounts and messages belonging to the authenticated project. Gateway calls Evolution; consumers do not connect to Evolution directly and never receive provider credentials, remote IDs, native payloads, or internal provider errors.
- Gateway owns remote provisioning, account-to-instance binding, QR retrieval, normalized connection states, message transport, webhook handling, deduplication, and persistence. Consumer projects own their user experience, presentation, and business rules. No consumer-specific business logic belongs in Gateway.
- F02-01–06 remain backend REST and Evolution integration tasks. F02-07 is the only UI exception: a minimal WhatsApp account table inside the existing authenticated Inertia dashboard, reusing F01's shell. It creates no account-creation form, separate frontend, or conversation interface.
- The existing F01 administrator interface remains separate from project integration REST. F02 adds no Evolution administration API. Keep only the minimal channel-provider boundary needed to isolate Evolution HTTP requests from application Actions; do not add a provider registry, generic capability engine, or Telegram implementation.

## Evolution request reference

The legacy `oswaldo-ore/gateway` repository is used only as a source of observed Evolution HTTP request shapes. The extracted reference is [Evolution API requests](../../../references/evolution-api-requests.md). It contains request methods, paths, headers, example bodies, event names, and known response-field observations only. Do not copy its NestJS/Prisma architecture, module structure, controllers, repositories, authentication, or persistence model.

The reference requests are not treated as a verified contract for the deployed Evolution server. F02-01 verifies the actual server version and the exact request/response fields required by this MVP.

## REST contracts and routes
- Gateway administrative UI remains the F01 dashboard. F02-07 adds only a WhatsApp accounts listing and row actions; it adds no Evolution settings page or administrative provider API.
- Evolution connection settings come from the AI Gateway backend environment: `EVOLUTION_API_URL` and `EVOLUTION_API_KEY`. Do not persist these settings in PostgreSQL.
- Project integration routes require the F01-05 Bearer `PROJECT_TOKEN`; the project is derived from the authenticated principal. Never accept a caller-supplied project ID/key.
- Project account routes create and manage only the authenticated project's WhatsApp account. Gateway generates and owns the Evolution instance name.
- Evolution webhooks are delivered to the Gateway webhook endpoint configured for the instance. A webhook resolves the owning account by the stored Evolution instance name; the project is derived from that account.
- The project receives normalized account state, QR, connected phone number when confirmed by Evolution, and message results. It never calls Evolution directly.
- F02 supports text messages only. Interactive buttons, login buttons, Telegram, and other channels are deferred.

## Tasks

- [ ] Accepted by orchestrator (PENDING)
**Executability: RESEARCH.** Identify the deployed Evolution API version and verify the exact requests, response fields, webhook events, webhook configuration, and connected-account phone-number field needed by this MVP. Use the request examples in [Evolution API requests](../../../references/evolution-api-requests.md) as a starting point only. Capture representative responses with isolated fixtures. F02-01 is a research-only task. URL syntax validation is specified in F02-02; do not add DNS, IP, reachability, HTTPS-only, or provider-administration requirements. Owner/orchestrator records the verified contract and updates F02-02–06.
**Depends on:** F01-05. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `docs/plans/mvp/DECISIONS.md`
- `docs/references/evolution-api-requests.md`
- `isolated fixture`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — Evolution server version and official API contract. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Confirm the configured Evolution URL and the Gateway public webhook callback URL used for the instance webhook. Do not hardcode a host IP or localhost callback.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Verify only the deployed-version request/response details needed for instance creation, QR retrieval, connection state, webhook delivery, connected-account phone number, disconnect/reconnect, and text sending. Media/audio remain outside F02; interactive buttons and login buttons are deferred.
**Ordered contract integration:**
- [ ] Verify the deployed version's instance creation, QR, webhook setup, connection update, connected-account phone field, logout/reconnect and text-send request/response shapes using the extracted request reference.
- [ ] Resolve the webhook configuration endpoint discrepancy (`POST /webhook/instance` in current official docs versus `POST /webhook/set/:instance` in the legacy reference); capture the exact request body, including `enabled`, URL, event options and supported event names.
- [ ] Verify that `webhook_by_events: false` delivers the event discriminator in the shared callback payload, and capture the exact instance identifier, event name, message ID, connection state and owner-phone fields used by F02.
- [ ] Verify webhook authentication, retry/timeout behavior and response requirements for the deployed version; do not invent a signature, header or retry contract.
- [ ] Verify whether `SEND_MESSAGE` is needed in addition to `MESSAGES_UPDATE` for outbound message status correlation.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Use the webhook authentication mechanism confirmed for the deployed Evolution version; verify state and phone updates against captured provider fixtures. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unresolved provider request/response contract or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F02-02 — Environment configuration and Evolution HTTP client
- [ ] Accepted by orchestrator (PENDING)
**Executability: READY after F02-01.** Read the Evolution base URL and API key from the backend environment. No database settings table, provider registry, admin settings API, or credential-management UI.
**Depends on:** F02-01. **Worker:** medium. **Allowed scope / artifacts:**
- No separate environment example file; F00-02 owns the single `apps/backend/.env.example`.
- `apps/backend/config/evolution.ts`
- `apps/backend/src/modules/channels/infrastructure/clients/evolution.client.ts`
- Focused Action Unit and integration Feature specs for the client wiring, using a fake HTTP transport.
**Technical contract:** read `EVOLUTION_API_URL` and `EVOLUTION_API_KEY` from `apps/backend/.env` through `config/evolution.ts`. F00-02 owns the single `apps/backend/.env.example`; do not create another example file. If its existing environment contract must be amended to list the Evolution variables, reserve that exact file and obtain owner approval before editing it. Before making a request, parse `EVOLUTION_API_URL` as an absolute URL using the standard URL parser. Accept only `http:` and `https:` protocols and require a hostname. Reject a missing, malformed, relative, or unsupported-protocol URL as invalid configuration; log the configuration error and do not make an HTTP request. Do not require HTTPS. This is format validation only: do not perform DNS lookup, IP classification, reachability probing, TLS preflight, SSRF policy checks, or a separate connection-test request. Once the URL passes parsing, make the actual Evolution request using the configured URL and API key header confirmed by F02-01. A syntactically valid but nonexistent host, unavailable server, refused connection, timeout, or Evolution error is handled as a normal provider request failure, with a controlled response and useful log entry. If the URL or API key is missing, log that Evolution is not configured and return a controlled provider-unavailable result without making an HTTP request. Do not add a provider settings table or admin settings endpoint. Build the webhook callback URL from the existing `APP_URL` and the verified Gateway webhook route.
**Webhook configuration:** Gateway's `POST /api/v1/webhooks/evolution` is the receiving callback route; declaring this route does not subscribe an Evolution instance to it. After each instance is created, Gateway must explicitly configure that instance to send events to this callback using the instance-level webhook endpoint confirmed in F02-01. Point every instance to the same Gateway callback URL built from `APP_URL`. Prefer instance-level configuration rather than Evolution's global webhook settings so each account is explicitly bound to its own Gateway callback. Use one shared callback path with `webhook_by_events: false` so the event type remains in the payload; do not create a separate route for every event. Set `webhook_base64: false` because F02 accepts text only. Enable only the event types required by F02: `CONNECTION_UPDATE`, `MESSAGES_UPSERT`, and `MESSAGES_UPDATE`; include `SEND_MESSAGE` only if F02-01 confirms it is needed to reconcile outbound delivery. Do not subscribe to bulk history, contacts, chats, presence, groups, deletion, or other events outside this MVP. The official Evolution documentation describes both instance-level and global webhooks and recommends instance-level control for most use cases ([official webhook documentation](https://docs.evolutionfoundation.com.br/en/evolution-api/configuration/webhooks)). F02-01 must verify the deployed version's exact endpoint, request shape, payload discriminator and event payloads. If that version supports a per-instance custom webhook header, use it only after verifying its exact contract; otherwise use only the authentication mechanism confirmed in F02-01. Do not invent a signature scheme.
**Ordered contract integration:**
- [ ] Read `EVOLUTION_API_URL` and `EVOLUTION_API_KEY` from backend environment via `config/evolution.ts`.
- [ ] Send the Evolution API key using the verified request header.
- [ ] Missing configuration logs the unavailable condition and returns a controlled provider-unavailable response.
- [ ] Validate the URL format as an absolute `http:` or `https:` URL with a hostname; reject malformed/relative/unsupported-protocol values.
- [ ] Do not require HTTPS or perform DNS, IP, reachability, TLS, or SSRF preflight checks; send the request after syntax validation.
- [ ] Provide the verified per-instance webhook configuration request in the Evolution client; the actual instance-specific configuration call occurs in F02-03 after the instance is created.
**Tests and acceptance:** valid absolute HTTP and HTTPS URLs are accepted; malformed, relative, missing-host and unsupported-protocol values are rejected before HTTP; a syntactically valid but unreachable hostname proceeds to the HTTP client and its network failure is mapped to a controlled provider error; missing URL/key makes no HTTP call; provider error responses are surfaced as controlled integration errors. No live Evolution call without explicit owner authorization.
**Excluded:** database settings, provider registry, admin settings routes, HTTPS-only enforcement, DNS/IP/reachability preflight, SSRF destination policy for this operator-configured Evolution URL, Telegram, interactive buttons, and unrelated transport abstractions.
**Checkpoint:** pending; record exact files, commands/exit/counts, review and next task in HISTORY.

### F02-03 — Project WhatsApp account provisioning
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED until F02-01 confirms the create-instance request and response.** Gateway generates a unique instance name. The consumer does not supply an Evolution instance name or connected phone number. F02 implements the normal creation flow only; it does not implement automatic reconciliation or recovery for uncertain/partial remote creation.
**Depends on:** F02-02. **Worker:** medium; serialize shared route/model changes. **Allowed scope / artifacts:**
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
**Technical contract:** use `POST /api/v1/whatsapp/accounts` to provision an account and `GET /api/v1/whatsapp/accounts/:accountId` to retrieve it. Do not accept a project ID/key or provider instance name from the consumer. Require the F01-05 `PROJECT_TOKEN`; derive the project from the authenticated principal. Gateway generates and stores the Evolution instance name, then asks Evolution to create that instance. After Evolution confirms successful creation, configure that instance's webhook to the shared Gateway callback URL using the verified F02-01 endpoint and payload. Use one callback URL with `webhook_by_events: false`, `webhook_base64: false`, and only the F02 event allowlist confirmed by F02-01. If Evolution returns an error during instance creation or webhook configuration, log the provider error and return a controlled failure; do not report the account as ready. Do not implement automatic retries, remote reconciliation, compensating actions, or recovery workflows for partially completed/uncertain provisioning in this MVP. If Evolution reports that the instance name is already occupied, return the mapped provider error. Store the Gateway-generated instance name and use it for subsequent Evolution requests; do not require a separate remote instance ID unless F02-01 proves it is necessary. Do not accept a consumer-supplied phone number as the connected WhatsApp identity; `phone_e164` remains null until the connected account number is confirmed from Evolution.
**Ordered contract integration:**
- [ ] Implement or verify: POST /api/v1/whatsapp/accounts and GET /api/v1/whatsapp/accounts/:accountId using the authenticated PROJECT_TOKEN principal; no project selector.
- [ ] Apply and verify: remove project_id/project_key selectors from path, query and body; tenant comes only from the authenticated principal.
- [ ] Apply and verify: Gateway generates and persists a stable unique instance name.
- [ ] Apply and verify: send the verified create-instance request to Evolution.
- [ ] Apply and verify: store the provider instance reference returned by Evolution when provided.
- [ ] Apply and verify: handle Evolution's create response and map provider errors to a controlled Gateway response; do not add an instance lookup or duplicate-detection workflow.
- [ ] Apply and verify: configure the instance webhook after creation using the verified callback URL, event allowlist, `webhook_by_events: false`, and `webhook_base64: false`.
- [ ] Apply and verify: if instance creation or webhook setup fails, log the error and return a controlled failure; no automatic retry, reconciliation, compensation, or partial-provisioning recovery.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. CONTROLLER: authorize route, validate DTO, invoke one Action, serialize via listed Resource; Feature invalid/unauthorized/success. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic. RESOURCE: native transformer, explicit public fields, omit secrets.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** one account per project; Gateway-generated instance name is persisted and reused for subsequent QR, status, disconnect, reconnect, and messaging requests. Verify the normal successful create-and-webhook-configuration flow and controlled mapping/logging of Evolution errors, including an occupied instance name. Do not add tests or implementation for automatic provisioning recovery, reconciliation, or compensation. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, invalid or unavailable provider response, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F02-04 — QR and connection status
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED until F02-01 confirms QR, state, disconnect, reconnect, and connected-account phone response fields.** QR and connection state are obtained through the Evolution adapter; the connected phone number must come from Evolution, never from the consumer or an inbound contact message.
**Depends on:** F02-03. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/src/modules/channels/application/actions/request_whatsapp_qr.action.ts`
- `apps/backend/src/modules/channels/application/dtos/request_whatsapp_qr.dto.ts`
- `apps/backend/tests/unit/channels/request_whatsapp_qr.action.spec.ts`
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
**Native capability / controlled coupling:** CUSTOM — QR retrieval from Evolution; no QR persistence or renewal operation. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
**Technical contract:** expose QR retrieval, stored connection status, disconnect, and reconnect for the authenticated project's account. Gateway calls Evolution for QR, disconnect, and reconnect; `GET` status reads the state already stored in Gateway and does not poll Evolution. The instance name remains owned by Gateway. The account phone number is stored in `whatsapp_accounts.phone_e164` only when F02-01 confirms the exact Evolution response/webhook field representing the connected WhatsApp account. Do not derive it from the recipient/sender JID of an inbound message. QR is transient and is not persisted. Connection state is updated by Evolution webhooks, not periodic polling.
**Ordered contract integration:**
- [ ] Implement or verify: Account routes: /qr,/status,/disconnect,/reconnect.
- [ ] Apply and verify: return the stored normalized account state without polling Evolution.
- [ ] Apply and verify: request and return the QR from Evolution without persisting it; no QR renewal endpoint or renewal Action.
- [ ] Apply and verify: preserve the Gateway-generated instance name across reconnects.
- [ ] Apply and verify: persist the connected account phone number only from the verified Evolution owner-number field; leave it null until available.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. CONTROLLER: authorize route, validate DTO, invoke one Action, serialize via listed Resource; Feature invalid/unauthorized/success. RESOURCE: native transformer, explicit public fields, omit secrets.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** QR retrieval returns the current QR response from Evolution without persisting it; wrong project 404. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unresolved Evolution request/event field or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F02-05 — Identity and durable inbound event acceptance
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED until F02-01 confirms webhook event names, payload fields, authentication and retry behavior.** D02 selected pg-boss 12.43.0 for durable inbound-message scheduling. The webhook receiver is a single ingress point; the event dispatcher delegates each supported event to a focused Action.
**Depends on:** F02-04. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/database/migrations/ — Ace-generated only: channel_identities/conversations/messages (see DATA_MODEL)`
- `apps/backend/src/modules/messaging/infrastructure/models/channel_identity.model.ts`
- `apps/backend/src/modules/messaging/infrastructure/repositories/channel_identity.repository.ts`
- `apps/backend/src/modules/messaging/infrastructure/models/conversation.model.ts`
- `apps/backend/src/modules/messaging/infrastructure/repositories/conversation.repository.ts`
- `apps/backend/src/modules/messaging/infrastructure/models/message.model.ts`
- `apps/backend/src/modules/messaging/infrastructure/repositories/message.repository.ts`
- `apps/backend/src/modules/channels/infrastructure/models/whatsapp_account.model.ts`
- `apps/backend/src/modules/channels/infrastructure/repositories/whatsapp_account.repository.ts`
- `apps/backend/src/modules/messaging/application/actions/receive_webhook.action.ts` (event ingress and dispatch only)
- `apps/backend/src/modules/messaging/application/dtos/receive_webhook.dto.ts`
- `apps/backend/src/modules/channels/application/actions/update_whatsapp_connection.action.ts`
- `apps/backend/src/modules/channels/application/dtos/update_whatsapp_connection.dto.ts`
- `apps/backend/tests/unit/channels/update_whatsapp_connection.action.spec.ts`
- `apps/backend/src/modules/messaging/application/actions/receive_whatsapp_message.action.ts`
- `apps/backend/src/modules/messaging/application/dtos/receive_whatsapp_message.dto.ts`
- `apps/backend/tests/unit/messaging/receive_whatsapp_message.action.spec.ts`
- `apps/backend/src/modules/messaging/application/actions/update_whatsapp_message_status.action.ts`
- `apps/backend/src/modules/messaging/application/dtos/update_whatsapp_message_status.dto.ts`
- `apps/backend/tests/unit/messaging/update_whatsapp_message_status.action.spec.ts`
- `apps/backend/tests/unit/messaging/receive_webhook.action.spec.ts`
- `apps/backend/app/controllers/evolution_webhooks.controller.ts`
- `apps/backend/app/transformers/evolution_webhooks.resource.ts`
- `apps/backend/start/routes.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** CUSTOM — trusted webhook mapping and durable dedup using Lucid and selected job facility. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Exercise an Evolution webhook fixture; verify account state/phone updates and duplicate message-event rejection across backend recreation.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract — event reception and dispatch:** Evolution sends events to the existing Gateway webhook receiver configured on each instance. The HTTP controller performs only transport-level work: receive the request, validate the verified webhook credential/mechanism, validate the event DTO, invoke `ReceiveEvolutionWebhookAction`, and return the mapped HTTP result. The Action resolves the stored WhatsApp account from the Evolution instance name in the provider payload; it derives the project from that account and never trusts a project ID supplied by Evolution. It then dispatches by the verified event discriminator to a focused use-case Action. Do not build a generic event bus, plugin system, event registry framework, or one large Action containing all event-specific business logic.

**Event-to-action mapping:**
- `CONNECTION_UPDATE` → `UpdateWhatsappConnectionAction`: persist `CONNECTED`, `CONNECTING`, or `DISCONNECTED` immediately; handle session closure as `DISCONNECTED`. Capture `phone_e164` only from the verified connected-account owner-number field. If the webhook does not include it and F02-01 proves an instance-details lookup is required, perform that lookup as part of this connection transition; never use a message sender/recipient number.
- `MESSAGES_UPSERT` → `ReceiveWhatsappMessageAction`: accept supported inbound private text only, ignore self-sent, group and unsupported payloads, persist the normalized inbound message and atomically schedule its processing through the already selected D02 pg-boss mechanism. A webhook acknowledgement is sent only after durable acceptance.
- `MESSAGES_UPDATE` (and `SEND_MESSAGE` only if F02-01 confirms it is required) → `UpdateWhatsappMessageStatusAction`: correlate by the verified provider message ID and update the existing outbound message delivery state. Do not create a new message from an uncorrelated status event.
- Unknown or out-of-scope event types → acknowledge as ignored after safe account/credential handling; do not trigger business processing or create generic event records.

All event handlers must be idempotent. Connection updates are safe repeated state assignments. Message upsert deduplication uses the provider account and stable provider message identity; status updates target the existing provider message. Persist only the minimum message/account state already required by F02. Do not add a generic webhook-event table or persist raw webhook payloads. Authenticate webhooks only with the mechanism confirmed in F02-01 for the deployed Evolution version.
**Ordered contract integration:**
- [ ] Implement or verify the single callback route `POST /api/v1/webhooks/evolution`; do not add event-specific routes for this MVP.
- [ ] Apply and verify: controller delegates to `ReceiveEvolutionWebhookAction`; it resolves the instance to the stored account and derives the tenant from that account.
- [ ] Apply and verify: dispatch `CONNECTION_UPDATE` to the connection-state Action and persist session closure as `DISCONNECTED`.
- [ ] Apply and verify: capture `phone_e164` only from the verified connected-account owner-number field or the verified instance-details lookup.
- [ ] Apply and verify: dispatch `MESSAGES_UPSERT` to inbound private-text handling; ignore self, group, and unsupported messages.
- [ ] Apply and verify: atomically persist the inbound message and enqueue its processing using D02; acknowledge only after durable acceptance.
- [ ] Apply and verify: dispatch `MESSAGES_UPDATE` (and verified `SEND_MESSAGE` if needed) to the message-status Action; correlate only to an existing provider message.
- [ ] Apply and verify: duplicate events cause no duplicate message or processing job; repeated connection events remain safe.
- [ ] Apply and verify: unknown/out-of-scope events are safely ignored without raw-payload persistence or generic event records.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. CONTROLLER: authorize route, validate DTO, invoke one Action, serialize via listed Resource; Feature invalid/unauthorized/success. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic. RESOURCE: native transformer, explicit public fields, omit secrets.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** return 202 only after the event's state change is committed or the inbound message and D02 job are durably accepted; duplicate events return a successful acknowledgement without new work; invalid webhook authentication returns 401; malformed required event fields return 400; persistence/queue failure returns 503 so Evolution can retry. Unknown/out-of-scope event types are acknowledged as ignored to avoid endless retries. Test each event-to-Action mapping, tenant resolution from instance binding, duplicate delivery, process restart/recovery, and failure before durable acceptance. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unresolved provider event or request field or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F02-06 — Text delivery and message/connection status events
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** F02-01/D02 must settle send/receipt signatures, claim/result transitions, uncertain status and retry rules. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
**Depends on:** F02-05. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/src/modules/messaging/application/actions/send_message.action.ts`
- `apps/backend/src/modules/messaging/application/dtos/send_message.dto.ts`
- `apps/backend/tests/unit/messaging/send_message.action.spec.ts`
- `apps/backend/src/modules/messaging/infrastructure/models/message.model.ts`
- `apps/backend/src/modules/messaging/infrastructure/repositories/message.repository.ts`
- `apps/backend/src/modules/channels/infrastructure/clients/evolution.client.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** CUSTOM — delivery mapping and uncertain outcome handling using Evolution and Lucid. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
**Technical contract:** expose project-authenticated REST operations to send text messages and retrieve their normalized delivery status. Gateway forwards the request to the Evolution text-send endpoint using its stored instance name and API key, then returns a normalized result. Use the F01-05 `PROJECT_TOKEN` principal to scope the account; never accept a project selector or Evolution instance name from the caller. Persist the outbound message and provider message ID using the existing message model. F02 sends text only; interactive buttons, login buttons, media, and audio are outside this phase. Delivery-status webhook events are handled by the single `UpdateWhatsappMessageStatusAction` and DTO reserved in F02-05; F02-06 must reuse them and must not create a second status-update Action, DTO, or Unit test.
**Ordered contract integration:**
- [ ] Implement or verify: Persist outbound intent before send.
- [ ] Apply and verify: claim once.
- [ ] Apply and verify: map provider ID/receipts.
- [ ] Apply and verify: ensure Evolution delivery receipts update the stored message through F02-05's `UpdateWhatsappMessageStatusAction`; do not add a second status-update Action or DTO.
- [ ] Apply and verify: send text only; interactive buttons, login buttons, media, and audio are excluded from F02.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic. CLIENT: external protocol transport only, bounded requests and mapped errors; no use-case orchestration.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** a fake provider confirms exactly one send; duplicate receipts are harmless; project A cannot read or send through project B's account/message; invalid tokens and inactive projects are rejected; responses contain no secrets or provider internals. Real QR/send checks require explicit owner authorization. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unresolved Evolution request/response or delivery-event contract or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F02-07 — Administrative WhatsApp accounts view (dashboard subtask)
- [ ] Accepted by orchestrator (PENDING)

**Executability: BLOCKED until F02-03 and the account lifecycle operations are accepted.** This is a small extension to the existing F01 Inertia dashboard, not a new frontend or a new provider-administration API.

**Depends on:** F01-04, F02-03 and the verified account QR/reconnect/disconnect operations from F02. **Worker:** medium; reserve exact paths after auditing existing admin project controller, account Actions and web page structure. **Allowed scope / artifacts:**
- Existing authenticated Inertia dashboard shell and navigation
- One WhatsApp admin page/component within the existing `apps/backend/inertia` tree
- Existing web controller/routes only as required to render the page and invoke authorized account Actions
- A minimal read Action/repository method only if the existing account query cannot safely support an admin-wide list; do not duplicate existing account use cases
- Focused Feature coverage for the admin page and row actions

**UI contract:**
- Add one sidebar entry named `WhatsApp`.
- Render a table with the Evolution WhatsApp instance identifier (`instance_name` / Instance ID), the Project it belongs to, and a final actions column.
- Each row's final cell contains a three-dot menu. Show only operations already supported by the existing account lifecycle: view/refresh QR when disconnected or awaiting connection, reconnect when applicable, and disconnect when connected. Hide or disable actions that do not apply to the current account state. Do not invent new provider operations.
- Include a project link/button that navigates to the Projects view with that exact project pre-filtered/selected. It must not change the project or expose another tenant's data.
- The page is an administrative view of existing accounts; it does not create instances, expose Evolution credentials, display raw provider payloads, or implement conversations/messages UI.

**Security and architecture:**
- Reuse the authenticated administrator web session and existing project/account Actions. Never call Evolution directly from React.
- Admin listing is authorized server-side and may list accounts across projects only for the authenticated Gateway administrator. Every row action resolves the stored account and owning project server-side; do not trust a project or instance identifier from the browser as tenant authorization.
- Keep project-facing REST contracts unchanged. Do not add an Evolution administration API or provider settings table.
- Use the existing account state and normalized QR response; QR remains transient and must not be persisted or logged.

**Acceptance:** WhatsApp appears as the second dashboard module beside Projects; table shows instance ID and owning project; three-dot menu offers only state-appropriate existing WhatsApp operations; project link opens Projects filtered to the correct project; no new frontend, provider API, credential exposure or conversation UI.

## Phase acceptance and manual verification
Orchestrator reviews each task and phase regression; reproduce observable result above using isolated fixtures, verify negative cases and schema constraints. Real providers only user-authorized. No phase accepted until all task checkboxes and evidence are valid. Rollback own changes only; migrations reverse dependency order in disposable DB. Record blockers in HISTORY.
