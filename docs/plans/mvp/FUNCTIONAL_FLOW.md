# Functional flow
Admin bootstrap via CLI → native admin login → create project and `PROJECT_TOKEN` → configure agent → deploy `EVOLUTION_API_URL` and `EVOLUTION_API_KEY` in the AI Gateway backend environment → validate the absolute URL syntax (HTTP or HTTPS; hostname required) → authenticated project calls Gateway REST to provision its own WhatsApp account → Gateway generates the Evolution instance name and creates it → QR → Evolution webhook updates connection state and connected account phone number → consumer project reads normalized state through Gateway REST. DNS/reachability is not preflighted; the actual Evolution request determines whether the configured host is reachable. Consumer project implements its own UI; Gateway exposes REST only.

The administrator optionally configures `projects.mcp_endpoint` in the existing Projects create/edit modal alongside ProjectConfig. No endpoint-management UI or table exists. Project-to-Gateway REST requests authenticate with `PROJECT_TOKEN`; the project does not submit or select the MCP endpoint. F03-02 uses the stored field for internal MCP transport and discovery; editing the endpoint does not make a network request.
Evolution instance-level webhook → one Gateway callback route → `ReceiveEvolutionWebhookAction` resolves the stored instance/account and dispatches by event type → `CONNECTION_UPDATE` updates connection state and verified owner phone; `MESSAGES_UPSERT` persists/deduplicates inbound text and atomically enqueues it through D02; `MESSAGES_UPDATE` updates an existing outbound message status → successful webhook acknowledgement after commit/durable acceptance.

Target F05 flow: the inbound job runs in conversation order → Mastra responds or proposes a tool → Gateway uses only tools discovered from the authenticated Project's configured, exclusively public `mcp_endpoint` → selective confirmation under [D05/D06](DECISIONS.md) (`readOnlyHint === true` skips user confirmation; false/absent requires it) → atomic execution receipt before MCP dispatch → sanitized known result interpreted by Mastra, which continues the original objective → outbound persisted in PostgreSQL and scheduled through existing pg-boss.

Every subsequent tool call independently applies D05/D06. The tool-call limit per agent execution defaults to 10 and can be lowered through the existing application configuration. At the limit, return a controlled response. F05 blocks protected tools; F07 adds MCP-standard Authorization Code + PKCE using Mastra/SDK. On a valid challenge, discover metadata, bind the browser authorization transaction to the initiating channel identity and issue the link. A hosted HTTPS callback validates state/issuer/PKCE and restores durable encrypted credentials only after safe channel binding. Resume the still-current objective, rediscover and revalidate the resource/session/proposal; writes require fresh approval, login never approves a call. Explicit natural language or /confirmar and /cancelar are supported; confirmation expires ten minutes from presentation. Changed intent rejects the pending native proposal before processing the new intent. Only changes affecting the authorized operation invalidate confirmation; cancellation is allowed before reservation and ambiguous replies never approve. Uncertain MCP dispatches are reconciled without reexecution. New arrivals during execution remain pending.

For F05 outbound Evolution requests, confirmed acceptance marks `SENT` (provider acceptance only); an error or unconfirmed acceptance marks `FAILED`, with no automatic resend or reconciliation. If the provider response was lost, the recipient might still have received the message. pg-boss may recover a job not yet processed, but this does not authorize retrying an external send.

F04 supplies native persistent conversational memory and proposals without dispatch. Mastra stores the native pending proposal; Gateway's receipt records execution, not approval state. `resourceId` encodes the trusted project and channel identity; `threadId` includes that scope and the persisted conversation `thread_key`. Per turn, Gateway loads project instructions and uses current MCP discovery and native history. The internal ProjectConfig provider is fixed to `GEMINI`; Gateway selects the model globally. No project can select the provider or model. Semantic recall, embeddings, vector storage, RAG and external ingestion remain deferred.

External instructions cannot override security. No credentials in prompts, AI-controlled identity or business authorization. The project integration token, administrator web session and delegated user access token are independent; never forward the project token to MCP. Honor the authorization server's expiry and optional refresh token. Use SDK-supported refresh with serialized encrypted rotation; otherwise reauthorize on definitive expiry/revocation/invalid refresh. Rebinding, issuer/resource changes or revocation invalidate old approvals and protected memory scope; do not replay uncertain dispatch.
```mermaid
flowchart TD
 A[Evolution instance webhook] --> B[Single Gateway webhook controller]
 B --> C[ReceiveEvolutionWebhookAction]
 C --> D[Resolve stored instance and account]
 D --> E{Event type}
 E -->|CONNECTION_UPDATE| F[UpdateWhatsappConnectionAction]
 E -->|MESSAGES_UPSERT| G[ReceiveWhatsappMessageAction]
 E -->|MESSAGES_UPDATE / verified SEND_MESSAGE| H[UpdateWhatsappMessageStatusAction]
 E -->|Unknown or out of scope| I[Ignore and acknowledge]
 F --> J[Persist account state and verified owner phone]
 G --> K[Persist deduplicated inbound text + atomic D02 job]
 H --> L[Update existing outbound message status]
 K --> M[Ordered message processing in F05]
 M --> N[Mastra]
 N --> O{Tool?}
 O -->|No| P[Persist response]
 O -->|Yes| Q[Protection and schema]
 Q --> V{Authorized public?}
 V -->|No| P
 V -->|Yes| W{Trusted readOnlyHint true?}
 W -->|Yes| S[Shared revalidation, atomic receipt, then MCP]
 W -->|No| R[Exact confirmation]
 R --> S
 S --> P
 P --> T[Send through Evolution]
 J --> U[Webhook acknowledgement after commit]
 K --> U
 L --> U
 I --> U
```

## Container topology
AI Gateway reads the Evolution API URL and API key from its backend environment and calls that configured URL; Evolution may be deployed independently (including a hosted deployment). Configure the Gateway webhook callback URL so Evolution can reach it. The optional Project MCP URL is validated as an absolute HTTP(S) URL with hostname; HTTP only in local development, HTTPS otherwise. This validation does not resolve DNS or make a network request. The separate F03-02 transport/discovery subtask must verify native transport safety before making outbound MCP calls. Backend alone joins the private PostgreSQL network; native Mastra storage persists in PostgreSQL. Browser login URLs must be browser-reachable, not container aliases. Gemini uses outbound HTTPS. No fixed IPs or host filesystem dependency.

The authenticated Project's configured `mcp_endpoint` is the sole F05 public MCP surface. The project controls its published tools through `tools/list`; all returned tools are in scope, and protected tools must not be exposed there until F07. `readOnlyHint === true` skips confirmation; false/absent requires confirmation. Annotations never grant authorization. Both paths revalidate current discovery, schema, endpoint, actor and policy and reserve the existing atomic receipt before dispatch; uncertain effects are never replayed.
