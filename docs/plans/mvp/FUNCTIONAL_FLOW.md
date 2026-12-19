# Functional flow
Admin bootstrap via CLI → native admin login → create project and `PROJECT_TOKEN` → configure agent → deploy `EVOLUTION_API_URL` and `EVOLUTION_API_KEY` in the AI Gateway backend environment → validate the absolute URL syntax (HTTP or HTTPS; hostname required) → authenticated project calls Gateway REST to provision its own WhatsApp account → Gateway generates the Evolution instance name and creates it → QR → Evolution webhook updates connection state and connected account phone number → consumer project reads normalized state through Gateway REST. DNS/reachability is not preflighted; the actual Evolution request determines whether the configured host is reachable. Consumer project implements its own UI; Gateway exposes REST only.
Evolution webhook → resolve instance to its stored WhatsApp account → immediately update CONNECTED/CONNECTING/DISCONNECTED state and the confirmed connected phone number → persist/deduplicate inbound message event → durable acceptance → ordered claim → Mastra proposal/response → resolve discovered tool and trusted protection policy → protected without user OAuth session: block (F05), initiate MCP-standard OAuth 2.1 Authorization Code + PKCE and issue browser link (F07) → explicit approval bound to sender/project/tool/schema/arguments/revision → atomic claim → MCP call → durable result → agent interprets → outbound persisted → Evolution delivery. Every subsequent tool call repeats approval. Modification invalidates prior approval; cancellation before claim only; ambiguous reply never approves. Timeout after dispatch is uncertain, not retryable by default. No credentials in prompts. F04 supplies native persistent memory before first functional orchestration. Stage 2 adds optional advanced memory, debounce and audio. Each turn loads the project's configured `system_prompt` and `agent_name`, current MCP discovery, native history and technical pending state; external instructions cannot override security. Intermediate tools may advance the same objective; changing a proposal invalidates its approval. After OAuth callback recover objective, revalidate tool/schema/arguments and require fresh approval. Project → Gateway Bearer integration token (F01-05) is independent from the administrator's web session and from Gateway → MCP end-user OAuth Access Token (F07); never interchange or forward the project token to MCP. No Refresh Token is requested or stored: expired/revoked Access Token requires a new authorization flow. New arrivals during execution remain pending. No AI-controlled identity or business authorization.
```mermaid
flowchart TD
 A[Verified webhook] --> B[Durable message]
 B --> C[Mastra]
 C --> D{Tool?}
 D -->|No| H[Persist response]
 D -->|Yes| E[Protection and schema]
 E --> F[Exact confirmation]
 F --> G[Atomic claim and MCP]
 G --> H
 H --> I[Evolution]
```

## Container topology
AI Gateway reads the Evolution API URL and API key from its backend environment and calls that configured URL; Evolution may be deployed independently (including a hosted deployment). Configure the Gateway webhook callback URL so Evolution can reach it. MCP network isolation, destination authorization, and pinned transport remain governed by D05/D13 and are independent of the Evolution bridge. Backend alone joins the private PostgreSQL network; native Mastra storage persists in PostgreSQL. Browser login URLs must be browser-reachable, not container aliases. Gemini uses outbound HTTPS. No fixed IPs or host filesystem dependency.
