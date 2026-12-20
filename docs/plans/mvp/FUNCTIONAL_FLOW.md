# Functional flow
Admin bootstrap via CLI → native admin login → create project and `PROJECT_TOKEN` → configure agent → deploy `EVOLUTION_API_URL` and `EVOLUTION_API_KEY` in the AI Gateway backend environment → validate the absolute URL syntax (HTTP or HTTPS; hostname required) → authenticated project calls Gateway REST to provision its own WhatsApp account → Gateway generates the Evolution instance name and creates it → QR → Evolution webhook updates connection state and connected account phone number → consumer project reads normalized state through Gateway REST. DNS/reachability is not preflighted; the actual Evolution request determines whether the configured host is reachable. Consumer project implements its own UI; Gateway exposes REST only.

The administrator optionally configures `projects.mcp_endpoint` in the existing Projects create/edit modal alongside ProjectConfig. No MCP module, table or separate screen exists. Project-to-Gateway REST requests authenticate with `PROJECT_TOKEN`; the project does not submit or select the MCP endpoint. A later F03-02 subtask will use the stored Project field for MCP transport and discovery; no connection test or tool discovery is part of the endpoint-field task.
Evolution instance-level webhook → one Gateway callback route → `ReceiveEvolutionWebhookAction` resolves the stored instance/account and dispatches by event type → `CONNECTION_UPDATE` updates connection state and verified owner phone; `MESSAGES_UPSERT` persists/deduplicates inbound text and atomically enqueues it through D02; `MESSAGES_UPDATE` updates an existing outbound message status → successful webhook acknowledgement after commit/durable acceptance → inbound message job enters the existing ordered orchestration flow (Mastra proposal/response) → resolve discovered tool and trusted protection policy → protected without user OAuth session: block (F05), initiate MCP-standard OAuth 2.1 Authorization Code + PKCE and issue browser link (F07) → explicit approval bound to sender/project/tool/schema/arguments/revision → atomic claim → MCP call → durable result → agent interprets → outbound persisted → Evolution delivery. Every subsequent tool call repeats approval. Modification invalidates prior approval; cancellation before claim only; ambiguous reply never approves. Timeout after dispatch is uncertain, not retryable by default. No credentials in prompts. F04 supplies native Mastra persistent conversational memory before first functional orchestration. Memory resourceId is derived from the trusted project and channel identity; threadId is the persisted conversation thread_key. History is scoped to the current conversation; semantic recall across conversations, embeddings, vector storage and RAG are deferred. No external documents or knowledge-base ingestion are included. Later stages may add semantic memory if measured need justifies it, plus debounce and audio. Each turn loads the project's `system_prompt` and `agent_name`, internal `provider` enum, current MCP discovery, native history and technical pending state; Gateway resolves the model globally (Gemini in the MVP). Provider is assigned server-side as `GEMINI` and hidden from dashboard/API; no model/provider selector is exposed to projects. External instructions cannot override security. Intermediate tools may advance the same objective; changing a proposal invalidates its approval. After OAuth callback recover objective, revalidate tool/schema/arguments and require fresh approval. Project → Gateway Bearer integration token (F01-05) is independent from the administrator's web session and from Gateway → MCP end-user OAuth Access Token (F07); never interchange or forward the project token to MCP. No Refresh Token is requested or stored: expired/revoked Access Token requires a new authorization flow. New arrivals during execution remain pending. No AI-controlled identity or business authorization.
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
 Q --> R[Exact confirmation]
 R --> S[Atomic claim and MCP]
 S --> P
 P --> T[Send through Evolution]
 J --> U[Webhook acknowledgement after commit]
 K --> U
 L --> U
 I --> U
```

## Container topology
AI Gateway reads the Evolution API URL and API key from its backend environment and calls that configured URL; Evolution may be deployed independently (including a hosted deployment). Configure the Gateway webhook callback URL so Evolution can reach it. The optional Project MCP URL is validated as an absolute HTTP(S) URL with hostname; HTTP only in local development, HTTPS otherwise. This validation does not resolve DNS or make a network request. The separate F03-02 transport/discovery subtask must verify native transport safety before making outbound MCP calls. Backend alone joins the private PostgreSQL network; native Mastra storage persists in PostgreSQL. Browser login URLs must be browser-reachable, not container aliases. Gemini uses outbound HTTPS. No fixed IPs or host filesystem dependency.
