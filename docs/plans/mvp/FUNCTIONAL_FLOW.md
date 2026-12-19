# Functional flow
Admin bootstrap via CLI → native admin login → create project and token → configure agent → global Evolution config → provision account → QR → verified connected status → MCP config/test/discover.
Private text webhook → authenticate provider → resolve account from persisted instance → normalize sender/event → durable message acceptance → ordered conversation claim → Mastra proposal or response → resolve discovered tool and trusted protection policy → protected without session: block (F05), issue link (F07) → explicit approval bound to sender/project/tool/schema/arguments/revision → atomic claim → MCP call → durable result → agent interprets → outbound persisted → Evolution delivery. Every subsequent tool call repeats approval. Modification invalidates prior approval; cancellation before claim only; ambiguous reply never approves. Timeout after dispatch is uncertain, not retryable by default. No credentials in prompts. Stage 2 adds native memory, debounce and audio before agent invocation. New arrivals during execution remain pending. No AI-controlled identity or business authorization.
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
