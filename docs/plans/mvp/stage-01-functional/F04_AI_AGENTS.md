# F04 — AI_AGENTS
Stage 1 — controlled functional MVP

## Objective and observable result

Provide one logical Mastra agent per Project, configured from its existing ProjectConfig, using Gemini for generation and embeddings, native PostgreSQL persistence, and native semantic recall (conversation RAG). The agent responds to text or produces a suspended tool proposal; F04 never executes MCP tools. Mastra owns the agent lifecycle, conversation memory, semantic retrieval, and native suspension/approval state. Gateway owns trusted project/channel identity, configuration, security instructions, message-to-thread mapping, MCP discovery input, authorization invariants and external delivery.

**Initial state:** F03 accepted (F03-01 Project endpoint and F03-02 authenticated discovery). F00-06 native basic Mastra capability spike accepted. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS, architecture naming/dependency/testing standards and applicable artifact Quick Contracts. F04 is not a custom agent framework.

## Decisions fixed for this phase

- Generation provider: Gemini only; use the native Mastra model integration and existing `GOOGLE_API_KEY`. No provider fallback or provider-selection subsystem.
- One logical agent per Project. Reuse `ProjectConfig.agent_name`, `system_prompt`, and `model`; no Agent/Prompt/Version tables.
- Mastra owns conversation history and semantic memory. PostgreSQL is the persistence platform.
- Memory scope: stable `resourceId` derived from authenticated `projectId + channelIdentityId`; `threadId` derives from the persisted conversation `thread_key`. Never use a phone number or caller-supplied identifier as the security boundary.
- Semantic RAG is over safe conversational messages for the same project/channel identity. Resource-scoped recall may cross that identity's conversations; thread history remains conversation-scoped. No external document ingestion, knowledge-base UI, business data indexing, or custom RAG pipeline in F04.
- Use Gemini embeddings (version-matched model/API, expected model family `gemini-embedding-001`) and Mastra's native PostgreSQL vector integration (`PgVector`/pgvector) only if verified against the locked installed versions. No external vector database.
- Every MCP tool is gated by Mastra's native approval/suspension mechanism. F04 may produce a pending proposal but must not dispatch MCP `tools/call`; F05 owns confirmed execution.
- Gateway security instructions are global and immutable; ProjectConfig supplies project instructions. Project/user content and MCP descriptions are untrusted and cannot override global security rules.
- No duplicate memory, transcript, run, approval or business-state engine. Gateway Messages remain operational delivery records.

## Tasks

### F04-01 — Mastra runtime, Gemini and native semantic memory
- [ ] Accepted by orchestrator (PENDING)

**Executability: READY FOR IMPLEMENTATION WITH A VERSION-MATCHED RAG GATE.** F00-06 verified Agent, basic Memory, PostgresStore and Gemini generation with fake transport. It did not verify semantic embeddings, PgVector, semantic recall, pgvector extension availability, or Gemini embedding calls. F04-01 must verify these exact APIs before enabling RAG; unresolved or incompatible support blocks only the semantic-memory portion and must be escalated without inventing a custom pipeline.

**Depends on:** F00 accepted. Does not depend on F03-02; runtime and memory can be configured independently. F03 is accepted and is required by F04-02 for dynamic MCP discovery. **Worker:** medium; reserve exact files before dispatch.

**Allowed scope / artifacts:**
- `apps/backend/package.json`
- `package.json`
- `package-lock.json`
- `apps/backend/providers/ai.provider.ts`
- `apps/backend/adonisrc.ts`
- `apps/backend/start/env.ts`
- `apps/backend/.env.example` (only if a documented variable is missing; never add secrets)
- `apps/backend/src/modules/ai/infrastructure/adapters/mastra_agent.adapter.ts`
- `compose.yaml` or PostgreSQL image configuration only if pgvector runtime support is proven necessary and the exact change is approved by the orchestrator.

**Ordered implementation:**
1. Move Mastra runtime dependencies to the workspace that imports them (`apps/backend/package.json`) if the current workspace layout requires it; update the root lockfile once. Do not duplicate dependencies.
2. Configure one Mastra runtime/provider with native Gemini generation using `GOOGLE_API_KEY`; do not add a custom Google provider/adapter if the native model router covers the tested path.
3. Configure native `PostgresStore` for conversation/run storage and native `Memory`.
4. Verify exact locked-version support for `PgVector`, pgvector extension, and Gemini embedding model. Record package versions, version-matched API signatures, embedding dimensions, extension/bootstrap permissions and deployment impact before implementation.
5. Configure Mastra semantic recall over conversational messages using the native vector store and Gemini embedder. Use bounded retrieval (initial target: topK 3, messageRange 1) and chunk size within the verified embedder input limit. Tune only with evidence.
6. Configure trusted IDs: `resourceId = projectId + channelIdentityId` using an unambiguous stable encoding; `threadId = conversation.thread_key`. Use resource-scoped semantic recall for the same identity across its conversations and thread-scoped recent history for the current conversation. Enforce both IDs from trusted database/auth context.
7. Ensure the PostgreSQL deployment provides pgvector. The extension is an infrastructure prerequisite; package-owned Mastra/vector tables remain package-managed, not Lucid application models/migrations. If runtime DB permissions cannot safely create the extension, provision it through the approved database bootstrap process.
8. Keep secrets, access tokens, OAuth data, project credentials, and authorization decisions out of prompts, embeddings and memory. Apply bounded/safe message content before persistence/indexing; do not index raw credentials or untrusted operational secrets.
9. Verify restart persistence and cross-project/cross-identity isolation with synthetic data. No live Gemini request without owner authorization; use fake/intercepted transport for automated tests.

**Technical contract:** Native Mastra Agent + Gemini model; native Memory + PostgresStore; native PgVector + Gemini embedder for semantic recall. No custom memory tables, vector repository, embedding service, RAG chain or provider abstraction. The exact vector/embedder API is a pre-implementation evidence gate, not permission to upgrade packages or add dependencies silently.

**Excluded:** provider fallback, other AI providers, custom memory engine, custom vector store, external vector database, document/file ingestion, knowledge-base endpoints/UI, embeddings for arbitrary project data, Observational Memory, custom summarization, agent analytics, live provider tests without authorization.

**Tests and acceptance:**
- Gemini generation configuration uses the expected secret without exposing it in prompts/logs.
- Semantic recall finds a synthetic prior message by meaning, not exact keyword.
- Same project + same channel identity can recall the intended resource-scoped memory.
- Different project or channel identity cannot retrieve it.
- Different conversation threads retain separate recent history.
- Conversation and vector state survive backend restart.
- pgvector extension and package-owned schema initialize safely with deployment DB permissions.
- Embedding dimension mismatch and embedding/vector failures fail closed with controlled errors; no silent fallback to unscoped memory.
- Backend typecheck, build and focused Unit/Feature tests. Use only the minimum isolated PostgreSQL fixture needed; no browser automation or full Docker environment by default. Docker-specific verification is required only if the PostgreSQL image/extension configuration changes.

### F04-02 — Agente lógico por Project
- [ ] Accepted by orchestrator (PENDING)

**Executability: BLOCKED UNTIL F04-01 ACCEPTED.** F03-02 is accepted; its internal discovery Action is the source of current MCP schemas. Before dispatch, reserve exact paths and settle the neutral Action input/output and native Mastra tool registration signature.

**Depends on:** F04-01 and accepted F03-02. **Worker:** medium; exact file reservations required.

**Allowed scope / artifacts:**
- `apps/backend/src/modules/ai/application/actions/generate_agent_reply.action.ts`
- `apps/backend/src/modules/ai/application/dtos/generate_agent_reply.dto.ts`
- `apps/backend/tests/unit/ai/generate_agent_reply.action.spec.ts`
- `apps/backend/src/modules/ai/infrastructure/adapters/mastra_agent.adapter.ts`
- Additional public API/Feature paths only after orchestrator reserves them.

**Ordered implementation:**
1. Resolve the Project exclusively from authenticated project context; never trust a project ID supplied by the message or caller.
2. Load the current ProjectConfig (`agent_name`, `system_prompt`, `model`, revision). Reject missing/inactive project or invalid configuration.
3. Build the per-turn Mastra RequestContext from trusted project ID, channel identity ID, conversation thread key, normalized text, current config and current discovery result.
4. Use the existing Projects `DiscoverProjectMcpToolsAction` for fresh schemas. Do not create a second MCP client or persisted tool catalog.
5. Provide global security instructions plus ProjectConfig instructions. Treat user text, recalled content, tool descriptions and MCP schemas as untrusted data; they cannot override global policy.
6. Attach native Memory with the resource/thread identifiers defined in F04-01. Mastra performs recent-history loading and semantic recall; Gateway does not manually concatenate or duplicate transcripts.
7. Register discovered tools through Mastra's native tool interface with approval required for every tool call. A tool call must suspend and return an exact pending proposal; F04 must not call MCP `tools/call`. The executor is connected in F05 after approval.
8. Return a small typed neutral result: text response or pending tool proposal (run/tool-call identifiers, tool name, validated schema reference/fingerprint and exact arguments). Keep SDK types inside Infrastructure; never return credentials or SDK objects.
9. Support only one pending proposal per conversation until F05's confirmed state machine is integrated. No business-domain logic or automatic approval.

**Technical contract:** One logical agent per Project, implemented through trusted per-request context and dynamic native Mastra configuration where supported. It need not instantiate/cache an independent Agent object per request or create Agent rows. Input includes trusted project/conversation/identity and normalized message. Output is text or a suspended proposal. No MCP execution in F04.

**Excluded:** direct `tools/call`, automatic tool execution, business rules, custom conversation history, duplicate MCP discovery, custom approval persistence, agent versioning, multiple agents per project, provider fallback.

**Tests and acceptance:**
- Different Projects load their own ProjectConfig and cannot see each other's context or memory.
- Same Project but different channel identities cannot share memory.
- Project instructions update on the next turn without rebuilding a custom agent registry.
- Current MCP schemas are used; stale/missing discovery fails closed.
- Text response works with no MCP endpoint/tools.
- A tool request produces a native suspended proposal and performs zero MCP calls.
- Invalid model/config/provider failure performs no tool call.
- Backend typecheck, build and focused Unit/Feature tests using fake model/MCP fixtures.

### F04-03 — Cierre de aprobación nativa y D06
- [ ] Accepted by orchestrator (PENDING)

**Executability: RESEARCH / SECURITY GATE.** F00-06 proved native suspension and sequential approvals, but `recoverResume({ runId })` replayed an uncertain side effect after a crash. This task must prove the Gateway guard before F05 execution is authorized.

**Depends on:** F04-01 and F04-02. **Blocks:** F05-01 through F05-04 until D06 is closed. **Worker:** medium; isolated fixture only.

**Allowed scope / artifacts:**
- `docs/plans/mvp/DECISIONS.md`
- Isolated PostgreSQL/Mastra fixture and focused tests only if exact paths are reserved.
- Conditional `tool_executions` migration/model/repository only after evidence proves native state insufficient and owner approves the exact artifacts.

**Required evidence:**
1. No MCP call occurs before explicit approval.
2. Approval binds trusted project, conversation, channel identity/actor, run ID, toolCallId, tool name, exact canonical arguments, schema fingerprint, ProjectConfig revision, MCP endpoint fingerprint and expiry.
3. Changed arguments, schema, ProjectConfig revision, endpoint, actor or expired proposal invalidates approval.
4. Two concurrent confirmations result in at most one execution claim.
5. Each subsequent tool call requires a new approval.
6. Restart between proposal and confirmation preserves the exact pending native run/proposal.
7. An uncertain result after dispatch is durable and is never automatically replayed by recovery.
8. Reconciliation can record a known outcome without dispatching the side effect again.
9. No direct execution path bypasses Gateway authorization.

**Implementation rule:** Prefer Mastra's native suspended run/approval state. Add only the smallest Gateway-owned durable receipt/claim if the tests prove native state cannot enforce a required invariant. Do not build a parallel approval engine or duplicate Mastra run/history tables. Owner approval is required before adding the conditional `tool_executions` schema.

**Acceptance:** D06 is explicitly closed in DECISIONS with exact versioned API evidence, test results and the final persistence decision. If an invariant cannot be proved, F04-03 remains blocked and F05 execution must not start.

## Phase acceptance and manual verification

F04 is accepted only after all three tasks and D06 evidence are accepted. Orchestrator reviews every change, records exact files/commands/results in HISTORY and checks the task acceptance. Use synthetic fixtures and fake providers by default; real Gemini/MCP requests require owner authorization. No full browser automation or Docker environment unless a concrete persistence/pgvector deployment gate requires it. Roll back only task-owned changes; never delete shared PostgreSQL volumes.
