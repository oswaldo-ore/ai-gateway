# F02 — EVOLUTION_WHATSAPP
Stage 1 — controlled functional MVP
## Objective and observable result
Provide REST services for authenticated projects to provision and operate WhatsApp accounts, exchange text messages, and receive connection events through Evolution API. F01 is accepted; prerequisite: F01-05. F02-01 through F02-06 cover the backend REST and Evolution integration; F02-07 is a separately scoped WhatsApp accounts view in the existing Inertia dashboard. Gateway exposes normalized project-scoped REST contracts. Consumer projects implement their own interfaces and business rules. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), and [decisions](../DECISIONS.md). Follow AGENTS.md and the applicable Quick Contracts.

**Execution authorization (2026-12-19):** The owner authorized F02-02 through F02-06 in task order, with orchestrator acceptance before starting each successor, and approved adding the exact D02 dependency `pg-boss@12.43.0` in F02-05 on the existing PostgreSQL. The owner also approved passing the three optional Evolution variables through the existing `compose.yaml` backend service and sending a first text to recipients without a verified inbound conversation (see DATA_MODEL). Runtime tests against Evolution and E2E are outside this implementation authorization.

**Finite options:** Use the repository's [string enum contract](../../../backend/architecture/artifacts/domain/ENUM.md) for code-owned finite options, including statuses and outcome discriminators. Keep the approved REST and Evolution wire values stable.

## Normative responsibility and API separation
- Gateway authenticates consumer projects with the F01-05 Bearer `PROJECT_TOKEN` and derives `project_id` exclusively from the authenticated principal. Project integration routes MUST NOT accept `project_id` or `project_key` in the path, query, or body. A reference to an account owned by another tenant returns 404 without disclosing its existence.
- Evolution URL and API key are supplied through the AI Gateway backend environment; no database settings table or admin settings API exists. Use the existing `APP_URL` to build the externally reachable Gateway webhook callback URL.
- The project integration API, protected by `PROJECT_TOKEN`, operates only on accounts and messages belonging to the authenticated project. Gateway calls Evolution; consumers do not connect to Evolution directly and never receive provider credentials, remote IDs, native payloads, or internal provider errors.
- Gateway owns remote provisioning, account-to-instance binding, QR retrieval, normalized connection states, message transport, webhook handling, deduplication, and persistence. Consumer projects own their user experience, presentation, and business rules. No consumer-specific business logic belongs in Gateway.
- F02-01–06 remain backend REST and Evolution integration tasks. F02-07 is the only UI exception: a minimal WhatsApp account table inside the existing authenticated Inertia dashboard, reusing F01's shell. It creates no account-creation form, separate frontend, or conversation interface.
- The existing F01 administrator interface remains separate from project integration REST. F02 adds no Evolution administration API. Keep only the minimal channel-provider boundary needed to isolate Evolution HTTP requests from application Actions; do not add a provider registry, generic capability engine, or Telegram implementation.

## Evolution request reference

[Evolution API requests](../../../references/evolution-api-requests.md) records the verified contract for the owner-designated Evolution 2.3.5 source, the differences from the current official docs, and the legacy `oswaldo-ore/gateway` compatibility matrix. Functional verification against a running deployment is separate from contract research.

## REST contracts and routes
- Gateway administrative UI remains the F01 dashboard. F02-07 adds only a WhatsApp accounts listing and row actions; it adds no Evolution settings page or administrative provider API.
- Evolution connection settings come from the AI Gateway backend environment: `EVOLUTION_API_URL` and `EVOLUTION_API_KEY`. Do not persist these settings in PostgreSQL.
- Project integration routes require the F01-05 Bearer `PROJECT_TOKEN`; the project is derived from the authenticated principal. Never accept a caller-supplied project ID/key.
- Project account routes create and manage only the authenticated project's WhatsApp account. Gateway generates and owns the Evolution instance name.
- Evolution webhooks are delivered to the Gateway webhook endpoint configured for the instance. A webhook resolves the owning account by the stored Evolution instance name; the project is derived from that account.
- The project receives normalized account state, QR, connected phone number when confirmed by Evolution, and message results. It never calls Evolution directly.
- F02 supports text messages only. Interactive buttons, login buttons, Telegram, and other channels are deferred.

## Tasks

### F02-01 — Evolution API research and contract verification
- [x] Accepted by orchestrator for the owner-designated Evolution 2.3.5 source.
**Executability: COMPLETE (research only).** Verify the planned production contract from the owner-designated source checkout: exact REST requests, response fields, webhook configuration and events, and connected-account phone identity. The [Evolution API requests](../../../references/evolution-api-requests.md) include synthetic examples derived from the source. Runtime verification belongs to the later functional checks. No implementation authorization follows from this acceptance.
**Depends on:** F01-05. **Authorized scope:** F02-01 research and documentation only. Two independent read-only workstreams verify REST and webhooks against the intended production checkout, official documentation, and the legacy Gateway. The orchestrator owns updates to this plan, the existing Evolution request reference, and F02 entries in `DECISIONS.md` and `HISTORY.md`.
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — Evolution server version and official API contract. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Deployment verification:** During the later functional checks, confirm that the running image matches the reviewed source and that the configured Evolution origin and `<APP_URL>/api/v1/webhooks/evolution` are reachable. Verify pairing and owner identity, authenticated callback acknowledgement, and a correlated text receipt using an isolated account or owner-authorized runtime. Record effective retry and persistence settings if overridden.
**Ordered contract integration:**
- [x] Verify the REST routes, error and result shapes, and webhook producers against the intended 2.3.5 source.
- [x] Resolve the endpoint discrepancy for 2.3.5: `POST /webhook/set/:instance`, nested `webhook` body, `byEvents: false` and `base64: false`.
- [x] Verify the shared callback envelope, custom header forwarding, 2.3.5 retry defaults, owner identity, and `key.id` → `data.keyId` receipt correlation. `SEND_MESSAGE` is not needed.
**Checkpoint:** REST and webhook evidence reviewed from tag `2.3.5` (`d48fbc3a4e3686212228cc1e4ee95f4d56352a49`), official OpenAPI 2.3.7, and legacy Gateway source and fixtures. No live calls or Compose runs. The local Compose template uses an unpinned `latest` image, so this acceptance does not establish the running deployment version. F02-02 is next only after owner authorization; see [HISTORY](../HISTORY.md).

### F02-02 — Environment configuration and Evolution HTTP client
- [x] Accepted by orchestrator (local verification; no live Evolution).
**Executability: READY after F02-01.** Read the Evolution base URL and API key from the backend environment. No database settings table, provider registry, admin settings API, or credential-management UI.
**Depends on:** F02-01. **Worker:** medium. **Allowed scope / artifacts:**
- No separate environment example file; F00-02 owns the single `apps/backend/.env.example`.
- `apps/backend/config/evolution.ts`
- `apps/backend/src/modules/channels/infrastructure/clients/evolution.client.ts`
- Focused Action Unit and integration Feature specs for the client wiring, using a fake HTTP transport.
**Technical contract:** read `EVOLUTION_API_URL` and `EVOLUTION_API_KEY` from `apps/backend/.env` through `config/evolution.ts`. F00-02 owns the single `apps/backend/.env.example`; do not create another example file. If its existing environment contract must be amended to list the Evolution variables, reserve that exact file and obtain owner approval before editing it. Before making a request, parse `EVOLUTION_API_URL` as an absolute URL using the standard URL parser. Accept only `http:` and `https:` protocols and require a hostname. Reject a missing, malformed, relative, or unsupported-protocol URL as invalid configuration; log the configuration error and do not make an HTTP request. Do not require HTTPS. This is format validation only: do not perform DNS lookup, IP classification, reachability probing, TLS preflight, SSRF policy checks, or a separate connection-test request. Once the URL passes parsing, make the actual Evolution request using the configured URL and API key header confirmed by F02-01. A syntactically valid but nonexistent host, unavailable server, refused connection, timeout, or Evolution error is handled as a normal provider request failure, with a controlled response and useful log entry. If the URL or API key is missing, log that Evolution is not configured and return a controlled provider-unavailable result without making an HTTP request. Do not add a provider settings table or admin settings endpoint. Build the webhook callback URL from the existing `APP_URL` and the verified Gateway webhook route.
**Webhook configuration:** Use the [2.3.5 request shape](../../../references/evolution-api-requests.md#configure-instance-webhooks): per-instance `POST /webhook/set/:instance` with the nested `webhook` body and callback `<APP_URL>/api/v1/webhooks/evolution`. Set `byEvents: false`, `base64: false`, and subscribe only to `CONNECTION_UPDATE`, `MESSAGES_UPSERT` and `MESSAGES_UPDATE`. Evolution forwards the `x-gateway-webhook-secret` value set in `webhook.headers`; read it from `EVOLUTION_WEBHOOK_SECRET` and require it before provisioning or accepting webhooks. Do not use the REST API key or project token as the callback credential.
**Ordered contract integration:**
- [x] Read `EVOLUTION_API_URL`, `EVOLUTION_API_KEY` and `EVOLUTION_WEBHOOK_SECRET` from backend environment via `config/evolution.ts`.
- [x] Send the Evolution API key using the verified request header.
- [x] Missing configuration logs the unavailable condition and returns a controlled provider-unavailable response.
- [x] Validate the URL format as an absolute `http:` or `https:` URL with a hostname; reject malformed/relative/unsupported-protocol values.
- [x] Do not require HTTPS or perform DNS, IP, reachability, TLS, or SSRF preflight checks; send the request after syntax validation.
- [x] Provide the verified per-instance webhook configuration request in the Evolution client; the actual instance-specific configuration call occurs in F02-03 after the instance is created.
**Tests and acceptance:** valid absolute HTTP and HTTPS URLs are accepted; malformed, relative, missing-host and unsupported-protocol values are rejected before HTTP; a syntactically valid but unreachable hostname proceeds to the HTTP client and its network failure is mapped to a controlled provider error; missing URL/key makes no HTTP call; provider error responses are surfaced as controlled integration errors. No live Evolution call without explicit owner authorization.
**Excluded:** database settings, provider registry, admin settings routes, HTTPS-only enforcement, DNS/IP/reachability preflight, SSRF destination policy for this operator-configured Evolution URL, Telegram, interactive buttons, and unrelated transport abstractions.
**Checkpoint:** fake transport verification passed (5 cases), typecheck and build passed. See [HISTORY](../HISTORY.md). Next: F02-03.

### F02-03 — Project WhatsApp account provisioning
- [x] Accepted by orchestrator (isolated PostgreSQL and fake transport).
Gateway generates a unique instance name. The consumer does not supply an Evolution instance name or connected phone number. F02 implements the normal creation flow only; it does not implement automatic reconciliation or recovery for uncertain/partial remote creation.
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
**Technical contract:** use `POST /api/v1/whatsapp/accounts` to provision an account and `GET /api/v1/whatsapp/accounts/:accountId` to retrieve it. Require the F01-05 `PROJECT_TOKEN` and derive the project from the authenticated principal. Gateway generates and stores the Evolution instance name, creates the instance, and configures its webhook using the F02-02 request. If creation or webhook configuration fails, including an occupied name, log a sanitized provider error and return a controlled failure without reporting the account as ready. No automatic retries, remote reconciliation, compensation or recovery for partial provisioning. Store the Gateway-generated name for subsequent requests. `phone_e164` remains null until the connected account number is confirmed from Evolution.
**Ordered contract integration:**
- [x] Expose account creation and retrieval using the authenticated PROJECT_TOKEN principal; no project selector.
- [x] Derive tenant exclusively from the authenticated principal.
- [x] Generate and persist a stable unique instance name.
- [x] Send `POST /instance/create` using the stored `instanceName`, `integration: "WHATSAPP-BAILEYS"` and `qrcode: false`; omit `number`.
- [x] Require `response.instance.instanceName` to match the stored name.
- [x] Map provider errors to controlled Gateway responses.
- [x] Configure the instance webhook after creation using the F02-02 client request.
- [x] Return controlled failure for failed creation or webhook setup, without automatic retries or recovery.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. CONTROLLER: authorize route, validate DTO, invoke one Action, serialize via listed Resource; Feature invalid/unauthorized/success. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic. RESOURCE: native transformer, explicit public fields, omit secrets.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** one account per project; Gateway-generated instance name is persisted and reused for subsequent QR, status, disconnect, reconnect, and messaging requests. Verify the normal successful create-and-webhook-configuration flow and controlled mapping/logging of Evolution errors, including an occupied instance name. Do not add tests or implementation for automatic provisioning recovery, reconciliation, or compensation. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Checkpoint:** verified migration status, rollback and reapply; local Unit/Feature checks, typecheck and build passed. See [HISTORY](../HISTORY.md). Next: F02-04.

### F02-04 — QR and connection status
- [x] Accepted by orchestrator (local routes and simulated Evolution; owner identity is verified in F02-05).
Evolution supplies QR and connection events; Gateway serves the stored connection state and the verified connected account phone.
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
**Technical contract:** expose QR retrieval, stored connection status, disconnect and reconnect for the authenticated project's account. Gateway calls Evolution for QR, disconnect and reconnect; `GET` status reads the state already stored in Gateway. QR is transient. Store only the normalized connected account phone from the open connection event in `whatsapp_accounts.phone_e164`.
**Ordered contract integration:**
- [x] Expose `/qr`, `/status`, `/disconnect` and `/reconnect` for the project-scoped account.
- [x] Return stored normalized account state without polling Evolution.
- [x] Use `GET /instance/connect/:instance` for QR and reconnect; handle QR, pending, already-open, and HTTP 200 with `error: true`. Do not persist or renew QR.
- [x] Use `DELETE /instance/logout/:instance` for disconnect. Preserve the instance and wait for its connection event to confirm state.
- [x] Verified with the F02-05 webhook handler: on an open event, normalize `data.wuid` only when it represents a valid phone JID; otherwise leave unknown phone nullable. No routine provider lookup is needed.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. CONTROLLER: authorize route, validate DTO, invoke one Action, serialize via listed Resource; Feature invalid/unauthorized/success. RESOURCE: native transformer, explicit public fields, omit secrets.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** QR retrieval returns the current QR response from Evolution without persisting it; wrong project 404. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Checkpoint:** full Japa run (63/63) on disposable PostgreSQL, typecheck and build passed. See [HISTORY](../HISTORY.md). Next: F02-05.

### F02-05 — Identity and durable inbound event acceptance
- [x] Accepted by orchestrator (owner-scoped local happy-path verification).
**Executability: BLOCKED until F02-01 acceptance and F02-04 completion.** D02 selected pg-boss 12.43.0 for durable inbound-message scheduling. The webhook receiver is a single ingress point; the event dispatcher delegates each supported event to a focused Action.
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
- `connection.update` → `UpdateWhatsappConnectionAction`: read `data.state` (`open`, `connecting`, `close` or `refused`); apply the F02-04 state and owner-phone rules.
- `messages.upsert` → `ReceiveWhatsappMessageAction`: accept supported private inbound `data.message.conversation` using `data.key.id`, `remoteJid` and `fromMe`; ignore self-sent, group, broadcast and unsupported payloads. Deduplicate within the bound account, persist and atomically enqueue via D02 before acknowledgement.
- `messages.update` → `UpdateWhatsappMessageStatusAction`: use outbound `data.fromMe`, `data.keyId` and `data.status` for a scoped update of an existing outbound message. Ignore uncorrelated receipts; do not create a message or depend on `SEND_MESSAGE`.
- Unknown or out-of-scope event types → acknowledge as ignored after safe account/credential handling; do not trigger business processing or create generic event records.

All event handlers must be idempotent. Connection updates are safe repeated state assignments. Message upsert deduplication uses the provider account and stable provider message identity; status updates target the existing provider message. Persist only the minimum message/account state already required by F02. Do not add a generic webhook-event table or persist raw webhook payloads. Authenticate webhooks only with the mechanism confirmed in F02-01 for the deployed Evolution version.
**Ordered contract integration:**
- [x] Expose the single callback route `POST /api/v1/webhooks/evolution`.
- [x] Delegate to `ReceiveWebhookAction`, resolving the account by its stored instance and deriving the tenant.
- [x] Dispatch connection events to the connection-state Action; close/refused map to `DISCONNECTED`.
- [x] Authenticate `x-gateway-webhook-secret` before resolving the instance and dispatching the event; persist the verified phone on `open`.
- [x] Dispatch inbound private text; exclude self, groups, and unsupported messages.
- [x] Persist the inbound message and publish its D02 job in one transaction before acknowledgement.
- [x] Dispatch `messages.update` to the single status-update Action with account/project correlation (code review; end-to-end receipt correlation belongs to F02-06).
- [x] Verify repeat delivery produces one message and one job in the local happy path.
- [x] Review the ignored-event path; no raw payload or generic event records are stored.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. CONTROLLER: authorize route, validate DTO, invoke one Action, serialize via listed Resource; Feature invalid/unauthorized/success. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic. RESOURCE: native transformer, explicit public fields, omit secrets.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** return 202 only after the event's state change is committed or the inbound message and D02 job are durably accepted; duplicate events return a successful acknowledgement without new work; invalid webhook authentication returns 401; malformed required event fields return 400; persistence/queue failure returns 503 so Evolution can retry. Unknown/out-of-scope event types are acknowledged as ignored to avoid endless retries. Test each event-to-Action mapping, tenant resolution from instance binding, duplicate delivery, process restart/recovery, and failure before durable acceptance. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Checkpoint:** owner limited final verification to the happy path on the existing local PostgreSQL 13 server. Typecheck, build and the local callback/phone/message/job flow passed. See [HISTORY](../HISTORY.md) for migration evidence and deferred runtime checks. Next: F02-06.

### F02-06 — Text delivery and message/connection status events
- [x] Accepted by orchestrator (owner-scoped local happy-path verification).
The provider send/receipt contract uses the existing DATA_MODEL states and durability rules, with no provider lookup workflow.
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
**Provider and outcome contract:** send `POST /message/sendText/:instance` with `number` and `text` strings. Persist `PENDING_SEND` intent first and claim it atomically as `SENDING` before dispatch. A successful response with nonempty string `key.id` records the provider ID and `SENT`; a proven rejection records `FAILED`. A generic provider `400` can also wrap an error after dispatch; classify only proven rejections as terminal failures. A timeout, disconnected transport, malformed success or other ambiguous result after dispatch becomes `UNCERTAIN`; do not automatically replay it, including on claim expiry when dispatch cannot be ruled out. Retries are allowed only when non-dispatch is established under D02. `messages.update` correlates `data.keyId` to `key.id`; `SERVER_ACK`, `DELIVERY_ACK` and `READ` are positive evidence for the existing `SENT` state, and an explicit correlated `ERROR` is failure evidence. `PENDING`, `PLAYED`, `DELETED` and unknown statuses do not advance F02 text delivery. Keep duplicates idempotent and do not assume receipt ordering. Read status from the local account/project-scoped record.
**Ordered contract integration:**
- [x] Persist outbound intent before send.
- [x] Claim once before dispatch.
- [x] Persist the provider ID and expose the account-scoped normalized state.
- [x] Verify a correlated receipt updates the stored message through F02-05's `UpdateWhatsappMessageStatusAction`.
- [x] Send text only, including a first message to a valid new recipient.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic. CLIENT: external protocol transport only, bounded requests and mapped errors; no use-case orchestration.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** a fake provider confirms exactly one send; duplicate receipts are harmless; project A cannot read or send through project B's account/message; invalid tokens and inactive projects are rejected; responses contain no secrets or provider internals. Real QR/send checks require explicit owner authorization. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Checkpoint:** typecheck, build and the targeted send/read/correlated receipt flow passed using local PostgreSQL 13.23 and fake Evolution transport. See [HISTORY](../HISTORY.md).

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
