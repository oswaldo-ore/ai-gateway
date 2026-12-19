# Evolution API request reference

This file contains request shapes observed in the existing `oswaldo-ore/gateway` implementation. It is a protocol reference only. It does not define the AI Gateway module structure, persistence model, authentication architecture, or provider abstraction.

**Compatibility status:** these requests were implemented and tested with synthetic HTTP fixtures in the reference repository. They are not proof that the target Evolution deployment exposes the same API version or behavior. F02-01 must verify the deployed version and confirm each request before implementation.

## Base configuration

The reference client uses the configured Evolution base URL and sends the Evolution API key in the `apikey` header.

- Base URL: `EVOLUTION_API_URL`
- API key: `EVOLUTION_API_KEY`
- Gateway public callback URL: use the existing `APP_URL` configuration and the Gateway webhook route confirmed in F02-01.
- Webhook secret: use `EVOLUTION_WEBHOOK_SECRET` only if the deployed Evolution version supports the per-instance custom webhook header shown below; otherwise use only its confirmed built-in webhook authentication mechanism.

If the required Evolution URL or API key is missing, AI Gateway logs that Evolution is not configured and returns a controlled provider-unavailable response. The URL is parsed as an absolute URL with an `http:` or `https:` protocol and a hostname before the request; this does not check DNS or reachability. Do not create a database settings table or administrative settings endpoint.

## Create an instance

Observed request:

```http
POST /instance/create
apikey: <EVOLUTION_API_KEY>
Content-Type: application/json
```

Observed body in the legacy implementation:

```json
{
  "instanceName": "<gateway-generated-instance-name>",
  "number": "<optional-number-used-by-legacy-reference>",
  "integration": "WHATSAPP-BAILEYS",
  "qrcode": false
}
```

The MVP generates `instanceName` in AI Gateway. The consumer does not choose the Evolution instance name. The legacy reference included a `number` input, but the MVP must not treat a caller-supplied number as the connected WhatsApp identity. F02-01 must determine whether the deployed Evolution version requires this field for creation. The account phone number stored by Gateway must come from Evolution's confirmed response or connection event, not from this request.

The legacy adapter also looked up an instance before creation:

```http
GET /instance/fetchInstances?instanceName=<instance-name>
apikey: <EVOLUTION_API_KEY>
```

Use this lookup only if F02-01 confirms it is supported by the deployed version and needed to reconcile an already-created instance.

## Configure instance webhooks

Observed request:

```http
POST /webhook/set/<instance-name>
apikey: <EVOLUTION_API_KEY>
Content-Type: application/json
```

Observed body:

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

The event list is the minimum observed set for inbound messages, delivery updates, and connection state. F02-01 must verify the exact event names, payloads, and whether custom webhook headers are supported by the deployed version. Do not invent a signature or authentication mechanism that Evolution does not support.

## Request a QR and read connection state

Observed requests:

```http
GET /instance/connect/<instance-name>
apikey: <EVOLUTION_API_KEY>
```

```http
GET /instance/connectionState/<instance-name>
apikey: <EVOLUTION_API_KEY>
```

The reference adapter reads QR data from the response and maps provider states `open`, `connecting`, and `close` to Gateway states `CONNECTED`, `CONNECTING`, and `DISCONNECTED`. Exact response fields and state values must be verified against the deployed version.

## Reconnect and disconnect

Observed requests:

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

The legacy reference exposes a restart request while connecting, but QR renewal is explicitly outside the F02 MVP scope. Do not implement a restart-based QR renewal endpoint or Action. The deployed-version methods for QR retrieval, logout/disconnect, and connect/reconnect must still be verified in F02-01.

## Send a text message

Observed request:

```http
POST /message/sendText/<instance-name>
apikey: <EVOLUTION_API_KEY>
Content-Type: application/json
```

Observed body:

```json
{
  "number": "<recipient-phone-number>",
  "text": "<message-text>"
}
```

The reference expects a provider message ID in the response at `key.id`. F02-01 must confirm the exact response shape. F02 MVP scope is text only; interactive buttons and login buttons are deferred.

## Webhook configuration model

The official Evolution documentation describes instance-level webhook configuration through the instance webhook endpoint, as well as global webhook settings. It recommends instance-level configuration for most deployments. It also documents `webhook_by_events` (one URL per event when enabled), `webhook_base64`, an event allowlist, and `GET /webhook/find/[instance]` for inspecting an instance's current webhook configuration. See the [official Evolution webhook documentation](https://docs.evolutionfoundation.com.br/en/evolution-api/configuration/webhooks).

For the AI Gateway MVP, configure the webhook per instance, use one shared callback URL with `webhook_by_events: false`, disable base64, and subscribe only to the F02 events confirmed by F02-01. The documentation page shows `/webhook/instance`, while the legacy repository uses `/webhook/set/<instance-name>`; F02-01 must verify the exact endpoint and body for the deployed Evolution version before implementation. Do not assume these routes are interchangeable.

## Webhook events consumed by the reference adapter

| Evolution event | Reference behavior |
|---|---|
| `MESSAGES_UPSERT` | Reads inbound message ID, sender JID, optional alternate JID, sender display name, text and timestamp. Ignores self-sent and group messages. |
| `MESSAGES_UPDATE` | Maps delivery acknowledgements such as sent, delivered, read, and failed. |
| `CONNECTION_UPDATE` | Maps connection state from the event data to the normalized Gateway connection state. |

The MVP event subscription is intentionally narrower than Evolution's full event catalog: `CONNECTION_UPDATE`, `MESSAGES_UPSERT`, and `MESSAGES_UPDATE`; `SEND_MESSAGE` is conditional on the deployed version's verified delivery semantics. `QRCODE_UPDATED` is not required when the QR is obtained directly from the instance-connect REST response. F02 does not consume history snapshots, contacts, chats, presence, groups, or deletion events.

**Connected account phone number:** the existing reference extracts `phoneE164` from an inbound message sender JID (or its alternate JID when the sender uses a LID). That is the remote contact's number, not proof of the WhatsApp account owner's connected number. Its connection-update normalizer does not currently extract the connected account phone number. Therefore, do not copy that sender extraction for `whatsapp_accounts.phone_e164`. F02-01 must inspect the deployed version's instance lookup/details response and connection webhook payload to identify and fixture-test the exact owner-number field returned after QR pairing. The current reference adapter does not extract the connected account's own number. Until confirmed, keep `phone_e164` nullable.

## Source evidence in the reference repository

- `src/modules/messaging/infrastructure/adapters/evolution/evolution.provider.ts`
- `test/contract/providers/evolution.contract.spec.ts`
- `test/contract/providers/evolution-qr.contract.spec.ts`

Only the HTTP request shapes and provider response fields relevant to this integration are recorded here. Do not copy the reference repository's NestJS/Prisma module structure, controllers, repositories, authentication guard, or persistence model into AI Gateway.
