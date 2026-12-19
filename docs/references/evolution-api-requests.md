# Evolution API request reference

**Evidence baseline:** intended production Evolution source at `E:\Oswaldo\whatsapp\evolution-api`, tag `2.3.5`, commit `d48fbc3a4e3686212228cc1e4ee95f4d56352a49`; legacy `oswaldo-ore/gateway` at `bba774c9f143380995d83b48bafb73f2032aed96`. Evolution file paths below are relative to the 2.3.5 checkout. Legacy fixture tests describe that Gateway's behavior only. The configured production server, image digest, callback reachability and production overrides were not verified; the checkout's Compose file references a floating `latest` API image.

## Base configuration

The reference client uses the configured Evolution base URL and sends the Evolution API key in the `apikey` header.

- Base URL: `EVOLUTION_API_URL`
- API key: `EVOLUTION_API_KEY`
- Provider REST calls use `apikey: <EVOLUTION_API_KEY>`; JSON requests also use `Content-Type: application/json`.
- Gateway public callback URL: `<APP_URL>/api/v1/webhooks/evolution`. `APP_URL` must be reachable by Evolution; the production value was not inspected.
- Configure `webhook.headers["x-gateway-webhook-secret"]` from `EVOLUTION_WEBHOOK_SECRET`. Evolution 2.3.5 forwards this custom header; AI Gateway verifies it before processing. The REST API key, project token and `apikey` in the webhook JSON are not the callback credential.

If the required Evolution URL or API key is missing, AI Gateway logs that Evolution is not configured and returns a controlled provider-unavailable response. The URL is parsed as an absolute URL with an `http:` or `https:` protocol and a hostname before the request; this does not check DNS or reachability. Do not create a database settings table or administrative settings endpoint.

## Create an instance

Source-verified request:

```http
POST /instance/create
apikey: <EVOLUTION_API_KEY>
Content-Type: application/json
```

F02 request body:

```json
{
  "instanceName": "<gateway-generated-instance-name>",
  "integration": "WHATSAPP-BAILEYS",
  "qrcode": false
}
```

Returns `201` with `instance.instanceName`, `instance.instanceId`, `instance.integration` and `instance.status`; the full response can include credentials and internal settings. Verify the returned name matches the Gateway-generated name. `instanceId` is not needed for subsequent F02 requests. `number` is optional in this Baileys flow; the legacy adapter supplied it, but F02 omits it and obtains the owner identity after pairing. An occupied name returns `403` from `instanceLoggedGuard`; F02 maps it to a controlled provisioning failure without pre-create lookup, recovery or remote cleanup.

Shared provider errors include `401` for missing/invalid API key, `404` for an unknown instance on instance-scoped routes, `400` for schema validation or invalid input, and server-side `5xx`. The guard/validation responses can include `status`, `error` and `response.message`; connect and restart can instead return a failure body with HTTP `200` (below). Evidence: `src/api/routes/instance.router.ts`, `src/api/controllers/instance.controller.ts`, `src/validate/instance.schema.ts`, `src/api/guards/{auth,instance}.guard.ts` and `src/api/abstract/abstract.router.ts`.

## Get instance information

`GET /instance/fetchInstances?instanceName=<encoded-instance-name>` has no request body. Returns `200` with an array of instance records; match `name` exactly. Relevant flat fields are `id`, `name`, `connectionStatus` and `ownerJid`. An unknown instance name can return `404`. The optional `number` query filter refers to the instance record's number, not proof of the linked WhatsApp owner. The open event supplies the owner directly, so neither polling nor a lookup in the normal connection transition is required. Evidence: `src/api/controllers/instance.controller.ts:370–397`, `src/api/services/monitor.service.ts:67–137` and `prisma/postgresql-schema.prisma` (`Instance`).

## Configure instance webhooks

Source-verified request:

```http
POST /webhook/set/<instance-name>
apikey: <EVOLUTION_API_KEY>
Content-Type: application/json
```

Request body:

```json
{
  "webhook": {
    "enabled": true,
    "url": "<AI_GATEWAY_PUBLIC_WEBHOOK_URL>",
    "headers": {
      "x-gateway-webhook-secret": "<configured-webhook-secret>"
    },
    "byEvents": false,
    "base64": false,
    "events": [
      "MESSAGES_UPSERT",
      "MESSAGES_UPDATE",
      "CONNECTION_UPDATE"
    ]
  }
}
```

The endpoint returns `201` with the stored configuration (`enabled`, `url`, `events`, `webhookByEvents`, `webhookBase64`, and configured headers). Pass a nonempty event list: 2.3.5 treats an empty enabled list as all events. `GET /webhook/find/<instance-name>` returns `200` with the stored configuration if present; it is not required for F02. Both routes use the provider REST credential. Do not return or log the stored headers.

The [official webhook configuration page](https://docs.evolutionfoundation.com.br/en/evolution-api/configuration/webhooks) illustrates `/webhook/instance` and snake_case options. The 2.3.5 router registers `/webhook/set/:instance` and validates the nested `webhook` object above, matching the legacy Gateway request. There is no `/webhook/instance` alias in that router. Do not fall back to the other route or mix request shapes. Evidence: `src/api/integrations/event/webhook/webhook.{router,schema,controller}.ts`.

## Request a QR and read connection state

Source-verified requests (no body):

```http
GET /instance/connect/<instance-name>
apikey: <EVOLUTION_API_KEY>
```

```http
GET /instance/connectionState/<instance-name>
apikey: <EVOLUTION_API_KEY>
```

Both return `200`. Connect returns the QR fields `code`, `base64`, `count` and optional `pairingCode` at the root when connecting or after starting a closed instance; some fields can be absent until the QR exists. When open it returns `{ "instance": { "instanceName": "...", "state": "open" } }` without a QR. The controller also has a fallback with `instance.status` and nested `qrcode`, and catches failures as `{ "error": true, "message": "..." }` with `200`. The connection-state route returns `instance.instanceName` and `instance.state` (`open`, `connecting`, `close`). Evidence: `instance.controller.ts:295–329,361–368` and `whatsapp.baileys.service.ts:300–306`. AI Gateway's status route reads its webhook-maintained state; it does not poll Evolution.

## Reconnect and disconnect

Source-verified requests (no body):

```http
POST /instance/restart/<instance-name>
apikey: <EVOLUTION_API_KEY>
```

```http
DELETE /instance/logout/<instance-name>
apikey: <EVOLUTION_API_KEY>
```

```http
GET /instance/connect/<instance-name>
apikey: <EVOLUTION_API_KEY>
```

Logout returns `200` with `status: "SUCCESS"`, `error: false` and `response.message: "Instance logged out"`; already closed returns `400`, and synchronous controller failures become `500`. Logout initiates asynchronous session teardown, so use the connection event to confirm the state. Reconnect after logout uses the same `GET /instance/connect/<instance-name>` as QR retrieval; re-pairing can be necessary. Restart is a distinct operation for open/connecting sessions and returns a `200` error body for a closed instance. The legacy Gateway uses restart while connecting; F02 does not use it for reconnect or QR renewal. Evidence: `instance.controller.ts:295–359,404–417` and `whatsapp.baileys.service.ts:264–274`.

## Send a text message

Source-verified request:

```http
POST /message/sendText/<instance-name>
apikey: <EVOLUTION_API_KEY>
Content-Type: application/json
```

Request body:

```json
{
  "number": "<recipient-country-code-and-number-digits>",
  "text": "<message-text>"
}
```

Baileys returns `201` with the prepared message: `key.id` is the provider message ID, `key.fromMe` marks the outbound message, and the result can include `key.remoteJid`, `status`, `message`, and `messageTimestamp`. A positive send result is not a delivery/read receipt. Validation or an invalid WhatsApp recipient can return `400`. A timeout, lost/malformed response after dispatch, or ambiguous provider error does not prove the send failed; the request has no verified client idempotency key in this flow. Evidence: `src/api/routes/sendMessage.router.ts`, `src/validate/message.schema.ts`, and `whatsapp.baileys.service.ts:2112–2116,2213–2220,2333–2347,4423–4453`.

## Retrieve provider message and status records (reference only)

| Source-verified operation | Example JSON body | Relevant `200` result |
|---|---|---|
| `POST /chat/findMessages/<instance-name>` | `{"where":{"key":{"id":"fixture-message-id"}}}` | `messages.{total,pages,currentPage,records}`; records have `key.id`, text/time/type and stored `MessageUpdate[].status`. |
| `POST /chat/findStatusMessage/<instance-name>` | `{"where":{"id":"fixture-message-id"}}` | Array of stored update rows with `keyId`, `remoteJid`, `fromMe` and `status`; the implementation filters by `instanceId`, `where.id` (as `keyId`), and optional `where.remoteJid`. |

Both use the normal REST credentials, JSON content type, and shared error handling. They read stored records subject to Evolution's persistence settings; an empty result does not prove non-delivery. Neither is part of the F02 send/status flow. Read the local project-scoped result in AI Gateway and update it through receipts. Evidence: `src/api/routes/chat.router.ts:164–182`, `src/validate/chat.schema.ts:204–264`, `whatsapp.baileys.service.ts:4787–4893`, `src/api/services/channel.service.ts:680–697`.

The current official OpenAPI is 2.3.7. Its [instance](https://docs.evolutionfoundation.com.br/api-reference/openapi/Evolution-API/instance.yaml), [message](https://docs.evolutionfoundation.com.br/api-reference/openapi/Evolution-API/message.yaml), and [chat](https://docs.evolutionfoundation.com.br/api-reference/openapi/Evolution-API/chat.yaml) references corroborate the main route names, but describe send-text success as `200` and do not list `findStatusMessage`. Use the 2.3.5 source for the intended build.

## Webhook delivery and acknowledgement

Evolution posts JSON to the configured URL unchanged when `byEvents: false`. The envelope includes `event`, `instance`, `data`, `destination`, `date_time`, `sender`, `server_url` and `apikey`. Match the stored instance name using `instance` and dispatch on the dotted lowercase `event` (e.g. `connection.update`); uppercase underscore names are for the subscription. Use the configured custom header for authentication. No request-body signature is used for F02. Never persist or log the raw envelope.

Evolution's Axios sender accepts any `2xx`, including `202`, without checking the response body. AI Gateway returns `202` only after durable acceptance, `400` for malformed required data, `401` for invalid credentials and `503` for transient persistence/queue failure. The 2.3.5 defaults are 30,000 ms per attempt, 10 total attempts, a 5-second initial delay, exponential backoff capped at 300 seconds before jitter (factor 0.2), and no retry for `400`, `401`, `403`, `404` or `422`. `503` and timeouts are retryable under these defaults. The deployment may override them with `WEBHOOK_REQUEST_TIMEOUT_MS` and `WEBHOOK_RETRY_*`; exhausted attempts are logged and do not guarantee eventual delivery. Evidence: `webhook.controller.ts:73–131,201–281` and `src/config/env.config.ts:786–801`.

## Baileys events and owner identity

The following are minimal synthetic payload excerpts derived from the 2.3.5 producers, not runtime captures:

```json
[
  {"event":"connection.update","instance":"fixture-instance","data":{"instance":"fixture-instance","state":"open","statusReason":200,"wuid":"15550100100@s.whatsapp.net"}},
  {"event":"messages.upsert","instance":"fixture-instance","data":{"key":{"id":"inbound-fixture-id","remoteJid":"15550100101@s.whatsapp.net","fromMe":false},"message":{"conversation":"Hello"},"messageTimestamp":1700000000}},
  {"event":"messages.update","instance":"fixture-instance","data":{"keyId":"outbound-fixture-id","remoteJid":"15550100101@s.whatsapp.net","fromMe":true,"status":"DELIVERY_ACK"}}
]
```

Each entry above is sent as its own object. Evidence: `src/api/integrations/channel/whatsapp/whatsapp.baileys.service.ts:325–332,394–495,1189,1352–1356,1419–1542,2333–2347,4423–4453`, `src/api/services/channel.service.ts:434–455` and `src/utils/renderStatus.ts`.

- **`CONNECTION_UPDATE`:** `data.state` maps `open` → `CONNECTED`, `connecting` → `CONNECTING`, `close`/`refused` → `DISCONNECTED`. Evolution may reconnect internally without emitting a terminal `close` for transient interruptions. On `open`, `data.wuid` is derived from the connected Baileys `client.user.id`, with a device suffix removed; the same value is stored as `ownerJid` in instance details. For a phone JID with a valid E.164 digit component, store `+` followed by those digits. A missing value, LID or other non-phone JID does not confirm a phone. Do not infer the number from `data.key.remoteJid`, `remoteJidAlt`, a configured `number`, or the shared envelope's `sender`.
- **`MESSAGES_UPSERT`:** `data` is one prepared message, with `data.key.id`, `.fromMe`, `.remoteJid` and optional `.remoteJidAlt` carried through from Baileys when present. Private text is `data.message.conversation`; the producer flattens extended text into this field. `data.messageTimestamp` is the message time, and `pushName` is optional display metadata. Ignore self-sent messages, groups, broadcasts and non-text messages. An alternate phone JID can describe the contact; it never identifies the connected account.
- **`MESSAGES_UPDATE`:** `data` is one flattened update. Require `data.fromMe === true` for outbound receipts and correlate `data.keyId` with the REST response's `key.id` within the bound account/project. Ignore optional `data.messageId` for correlation: it identifies an Evolution database row. Provider status strings are `ERROR`, `PENDING`, `SERVER_ACK`, `DELIVERY_ACK`, `READ`, `PLAYED`, with `DELETED` as a fallback in the producer. If `DATABASE_SAVE_DATA_HISTORIC` or `DATABASE_SAVE_DATA_NEW_MESSAGE` is enabled, the producer can skip the update when the original provider row is missing. `findStatusMessage` depends on stored update rows (`DATABASE_SAVE_MESSAGE_UPDATE`). Receipt delivery and ordering are not guaranteed.
- **`SEND_MESSAGE`:** the send echo contains the same prepared object returned by REST. `MESSAGES_UPDATE` supplies delivery updates using that same message ID. No `SEND_MESSAGE` subscription is needed for the verified correlation path. It supplies no request identifier that would safely resolve an ambiguous send after the response is lost. `QRCODE_UPDATED` and renewal are out of scope.

## Legacy Gateway compatibility

Paths in this table are relative to `oswaldo-ore/gateway`. **Provider** means `src/modules/messaging/infrastructure/adapters/evolution/evolution.provider.ts`.

| Capability | Existing implementation | Evidence | AI Gateway adaptation |
|---|---|---|---|
| Instance creation | Generates a name from project and idempotency data; supplies the caller's phone and looks up before creation. | Provider:190–280; `src/modules/messaging/application/actions/connect-instance.action.ts`; `test/contract/providers/evolution.contract.spec.ts` | Generate and persist a stable unique name; omit `number`, skip pre-lookup, trust the F01 project principal and configure the webhook after create. |
| QR | Reads QR fields and distinguishes pairing from open state. | Provider:285–308; `test/contract/providers/evolution-qr.contract.spec.ts` | Return transient QR without persisting it or adding renewal. |
| Connection | Normalizes provider states from REST and webhook events. | Provider:118–134,285–323; `test/contract/providers/evolution-qr.contract.spec.ts` | Persist webhook state; return stored project-scoped status. |
| Disconnect/reconnect | Logout and connect; restart used while connecting. | Provider:285–340; `test/contract/providers/evolution-qr.contract.spec.ts` | Logout and reconnect using the original name; track state via webhook. |
| Text sending | Sends `{ number, text }` and extracts `key.id`. | Provider:165–189; `test/contract/providers/evolution.contract.spec.ts` | Use a bounded Adonis infrastructure client and persist outbound intent and correlation. |
| Message status | Maps legacy receipt shapes; message retrieval reads local data for the project. | Provider:136–155; `src/modules/messaging/application/actions/get-message.action.ts`; `test/contract/providers/evolution.contract.spec.ts` | Use exact 2.3.5 `data.keyId`/`status` with the existing F02 states; read local status without provider polling. |
| Webhooks | Configures custom header and three events; adapts ingress and tests auth/dedup with fixtures. | Provider:64–81,230–280; `src/modules/messaging/infrastructure/http/controllers/webhook.controller.ts`; `test/e2e/gateway-mvp.e2e-spec.ts:873–907` | Native Adonis controller and one validated DTO at ingress; focused Actions with D02 durable acceptance. |
| Phone extraction | Extracts a contact number from inbound JIDs; provisioning stores the caller's phone. | Provider:85–115; `src/modules/messaging/application/actions/connect-instance.action.ts:34–47`; `test/contract/providers/evolution.contract.spec.ts` | Use only Evolution's connected owner identity; leave unknown phone nullable. |

Legacy channel bootstrap uses `EVOLUTION_URL`, `EVOLUTION_INSTANCE`, `EVOLUTION_API_KEY` and `EVOLUTION_WEBHOOK_SECRET` references in `configuration/channels.yaml`; AI Gateway uses `EVOLUTION_API_URL`, generates the instance name, and has no legacy YAML/server registry or NestJS/Prisma dependency.
