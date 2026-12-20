# Functional flow
Admin bootstrap via CLI → native admin login → create project and `PROJECT_TOKEN` → configure agent → deploy `EVOLUTION_API_URL` and `EVOLUTION_API_KEY` in the AI Gateway backend environment → validate the absolute URL syntax (HTTP or HTTPS; hostname required) → authenticated project calls Gateway REST to provision its own WhatsApp account → Gateway generates the Evolution instance name and creates it → QR → Evolution webhook updates connection state and connected account phone number → consumer project reads normalized state through Gateway REST. DNS/reachability is not preflighted; the actual Evolution request determines whether the configured host is reachable. Consumer project implements its own UI; Gateway exposes REST only.

The administrator optionally configures `projects.mcp_endpoint` in the existing Projects create/edit modal alongside ProjectConfig. No MCP module, table or separate screen exists. Project-to-Gateway REST requests authenticate with `PROJECT_TOKEN`; the project does not submit or select the MCP endpoint. A later F03-02 subtask will use the stored Project field for MCP transport and discovery; no connection test or tool discovery is part of the endpoint-field task.
Evolution instance-level webhook → one Gateway callback route → `ReceiveEvolutionWebhookAction` resolves the stored instance/account and dispatches by event type → `CONNECTION_UPDATE` updates connection state and verified owner phone; `MESSAGES_UPSERT` persists/deduplicates inbound text and atomically enqueues it through D02; `MESSAGES_UPDATE` updates an existing outbound message status → successful webhook acknowledgement after commit/durable acceptance.

Target F05 flow: the inbound job runs in conversation order → Mastra responds or proposes a tool → Gateway checks trusted protection policy → selective confirmation under [D05/D06](DECISIONS.md) (eligible trusted authorized public read-only calls proceed directly) → atomic execution receipt before MCP dispatch → known result interpreted by Mastra → outbound persisted → Evolution delivery. F05 blocks protected tools; F07 adds MCP-standard OAuth 2.1 Authorization Code + PKCE and a browser link. After OAuth, recover the objective, revalidate the proposal and require fresh approval. Every subsequent call independently applies the same policy. Explicit natural language or /confirmar and /cancelar are supported; confirmation expires ten minutes from presentation. Changed intent rejects the pending native proposal before processing the new intent. Only changes affecting the authorized operation invalidate confirmation; cancellation is allowed before reservation and ambiguous replies never approve. Uncertain dispatches are reconciled without reexecution. New arrivals during execution remain pending.

F04 supplies native persistent conversational memory and proposals without dispatch. Mastra stores the native pending proposal; Gateway's receipt records execution, not approval state. `resourceId` encodes the trusted project and channel identity; `threadId` includes that scope and the persisted conversation `thread_key`. Per turn, Gateway loads project instructions and uses current MCP discovery and native history. The internal ProjectConfig provider is fixed to `GEMINI`; Gateway selects the model globally. No project can select the provider or model. Semantic recall, embeddings, vector storage, RAG and external ingestion remain deferred.

External instructions cannot override security. No credentials in prompts, AI-controlled identity or business authorization. The project integration token, administrator web session and delegated user access token are independent; never forward the project token to MCP. No refresh token is requested or stored; expired or revoked access requires new authorization.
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
 K --> M[Existing ordered message orchestration]
 M --> N[Mastra]
 N --> O{Tool?}
 O -->|No| P[Persist response]
 O -->|Yes| Q[Protection and schema]
 Q --> V{Authorized public?}
 V -->|No| P
 V -->|Yes| W{Trusted readOnlyHint true?}
 W -->|Yes| S[Atomic claim and MCP]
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

Only authorized public tools from the trusted configured project MCP with explicit `readOnlyHint === true` may execute without confirmation. False, absent or untrusted hints require confirmation for otherwise authorized public tools; protected or unknown protection is blocked in F05. Annotations never grant authorization. Both paths revalidate current discovery, schema, endpoint, actor and policy and reserve the existing atomic receipt before dispatch; uncertain effects are never replayed.
