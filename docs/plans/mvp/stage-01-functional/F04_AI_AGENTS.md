# F04 — AI_AGENTS
Stage 1 — controlled functional MVP

## Objective and observable result

Provide one logical Mastra agent per Project, configured from its existing ProjectConfig, using Gemini for generation and native PostgreSQL persistence of conversational memory. The agent responds to text or produces a suspended tool proposal; F04 never executes MCP tools. Mastra owns the agent lifecycle, conversation history and memory, and native suspension/approval state. Gateway owns trusted project/channel identity, configuration, security instructions, message-to-thread mapping, MCP discovery input, public-endpoint scope, confirmation policy and dispatch safety.

**Initial state:** F03 accepted (F03-01 Project endpoint and F03-02 authenticated discovery). F00-06 native basic Mastra capability spike accepted. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS, architecture naming/dependency/testing standards and applicable artifact Quick Contracts. F04 is not a custom agent framework.

## Decisions fixed for this phase

- Gemini is the sole provider: use the native Mastra integration and `GOOGLE_API_KEY`. Gateway owns the global model (`google/gemini-2.5-flash`, D11); no fallback or per-project model selection.
- One logical agent per Project. F04-02 replaced `model` with the internal `provider` field, automatically assigned and constrained to `GEMINI`. ProjectConfig supplies `agent_name` and `system_prompt`; neither `model` nor `provider` is exposed in the dashboard or consumer API. No Agent/Prompt/Version tables.
- Mastra owns conversation history and persistent conversational memory. PostgreSQL is the persistence platform.
- Memory scope: `thread_key` is the conversation's persisted logical key, unique within its project. Mastra uses the physical identifiers `resourceId = JSON.stringify([projectId, channelIdentityId])` and `threadId = JSON.stringify([projectId, channelIdentityId, threadKey])` to avoid collisions in its global thread key. All values come from verified context and the persisted conversation; `conversationId` is not part of either key.
- F04 memory is conversational and scoped to the current conversation thread. It retains and retrieves prior messages from that conversation; it does not search semantically across separate conversations.
- Embeddings, vector storage, semantic recall/RAG and external document ingestion are deferred to a later phase. No vector database or embedding provider is introduced in F04.
- F04 historically gated every tool; the F05 prerequisite changes registration to selective native approval under D05/D06. F05 owns all MCP dispatch.
- Gateway security instructions are global and immutable; ProjectConfig supplies project instructions. Project/user content and MCP descriptions are untrusted and cannot override global security rules.
- No duplicate memory, transcript, run, approval or business-state engine. Gateway Messages remain operational delivery records.

## Tasks

### F04-01 - Mastra runtime, Gemini and persistent conversational memory
- [x] Accepted by orchestrator: native Gemini transport and PostgreSQL memory verified with the locked versions; see HISTORY.

**Accepted.** F04-01 integrated the capabilities verified in F00-06 and verified persistence and isolation using the locked versions and fake transport. Semantic embeddings, PgVector and RAG are outside F04.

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

**Ordered implementation:**
1. Move Mastra runtime dependencies to the workspace that imports them (`apps/backend/package.json`) if the current workspace layout requires it; update the root lockfile once. Do not duplicate dependencies.
2. Configure one Mastra runtime with native Gemini generation using the Gateway-owned global model setting and `GOOGLE_API_KEY`. F04-01 does not read or depend on ProjectConfig.provider; F04-02 adds the persisted provider enum and validates that only `GEMINI` is accepted. Do not add a custom Google provider/adapter if the native model router covers the tested path.
3. Configure native `PostgresStore` for conversation/run storage and native `Memory`.
4. Use the logical and physical memory keys defined above. The existing encoding is retained so stored histories and suspended runs remain addressable; see [D18](../DECISIONS.md).
5. Keep secrets, access tokens, OAuth data, project credentials and authorization decisions out of prompts and memory. Do not persist raw credentials or untrusted operational secrets.
6. Verify restart persistence and cross-project/cross-identity/conversation isolation with synthetic data. No live Gemini request without owner authorization; use fake/intercepted transport for automated tests.

**Technical contract:** Native Mastra Agent + Gemini model; native Memory + PostgresStore. Use Mastra's native conversational history and memory APIs. ProjectConfig persists the provider enum, while Gateway centrally resolves the model. No per-project model selection, provider fallback, custom provider abstraction, custom memory tables, transcript repository, embedding service, vector store or RAG chain.

**Excluded:** provider fallback, other AI providers, custom memory engine, custom vector store, external vector database, document/file ingestion, knowledge-base endpoints/UI, embeddings for arbitrary project data, Observational Memory, custom summarization, agent analytics, live provider tests without authorization.

**Tests and acceptance:**
- Gemini generation configuration uses the expected secret without exposing it in prompts/logs.
- Same project + same channel identity + same conversation restores the expected history after restart.
- Different projects, channel identities and conversation threads cannot read each other's history.
- Conversation memory survives backend restart.
- No embeddings, pgvector extension, vector tables or semantic recall are introduced.
- Backend typecheck, build and focused Unit/Feature tests. Use only the minimum isolated PostgreSQL fixture needed; no browser automation or full Docker environment by default. Docker-specific verification is required only if the PostgreSQL image/extension configuration changes.

### F04-02 — Agente lógico por Project
- [x] Accepted by orchestrator: current per-project configuration, original MCP schema, native suspension and restart verified for ordered turns; see HISTORY.

**Accepted for ordered internal turns.** F03's internal discovery Action is the source of current MCP schemas. F05 owns channel ingress and ordering.

**Depends on:** F04-01 and accepted F03-02. **Worker:** medium; exact file reservations required.

**Allowed scope / artifacts:**
- ProjectConfig schema/migration/model/DTO/validation/repository/Action paths required to replace the old `model` field with the internal `provider` enum; exact files must be reserved by the orchestrator before dispatch.
- Existing Projects create/edit Inertia form and page-prop paths required to remove the visible model input and ensure provider is never exposed; exact files must be reserved by the orchestrator before dispatch.
- `apps/backend/src/modules/ai/application/actions/generate_agent_reply.action.ts`
- `apps/backend/src/modules/ai/application/dtos/generate_agent_reply.dto.ts`
- `apps/backend/tests/unit/ai/generate_agent_reply.action.spec.ts`
- `apps/backend/src/modules/ai/infrastructure/adapters/mastra_agent.adapter.ts`
- Additional neutral contract/DTOs, internal module exports, provider binding and Feature specs reserved by the orchestrator.
- ProjectConfig provider migration, generated schema, insert/update mappings and affected Projects interfaces and tests.

**Ordered implementation:**
1. Resolve the Project exclusively from authenticated project context; never trust a project ID supplied by the message or caller.
2. Load the current ProjectConfig (`agent_name`, `system_prompt`, `provider`, revision). Resolve the actual Gemini model from Gateway-owned configuration, never from project input. Reject missing/inactive project or invalid configuration.
3. Replace the historical ProjectConfig `model` column with `provider` using a safe migration: backfill existing projects to `GEMINI` and enforce the allowed enum value. The server assigns `GEMINI` on creation and preserves it on updates. Never accept provider or model from dashboard form data or consumer REST payloads.
4. Remove the model input from Projects create/edit modals and remove model from ProjectConfig DTOs, validators, API responses and public page props. Do not display provider in the dashboard; it remains an internal persisted enum.
5. Build the per-turn Mastra RequestContext from trusted project ID, channel identity ID, conversation thread key, normalized text, current config and current discovery result.
6. Use the existing Projects `DiscoverProjectMcpToolsAction` for fresh schemas. Do not create a second MCP client or persisted tool catalog.
7. Provide global security instructions plus ProjectConfig instructions. Treat user text, recalled content, tool descriptions and MCP schemas as untrusted data; they cannot override global policy.
8. Attach native Memory with the resource/thread identifiers defined in F04-01. Mastra performs conversational history loading; Gateway does not manually concatenate or duplicate transcripts.
9. Register discovered tools through Mastra's native tool interface with selective native approval under D05/D06. Calls requiring confirmation suspend with an exact proposal; eligible reads use the same F05 dispatch guard without user approval. No MCP dispatch in standalone F04.
10. Return a small typed neutral result: text response or pending tool proposal (run/tool-call identifiers, tool name, validated schema reference/fingerprint and exact arguments). Keep SDK types inside Infrastructure; never return credentials or SDK objects.
11. For ordered turns, consult native pending runs and do not generate over an existing proposal. F04 is internal; F05 supplies ordered ingress with D02 before exposing the flow to channels. No distributed lock, parallel approval store, business-domain logic or automatic approval.

**Technical contract:** One logical agent per Project, implemented through trusted per-request context and dynamic native Mastra configuration where supported. It need not instantiate/cache an independent Agent object per request or create Agent rows. Input includes trusted project/conversation/identity and normalized message. Output is text or a suspended proposal. No MCP execution in F04.

**Excluded:** direct `tools/call`, automatic tool execution, business rules, custom conversation history, duplicate MCP discovery, custom approval persistence, agent versioning, multiple agents per project, provider fallback.

**Tests and acceptance:**
- Different Projects load their own ProjectConfig and cannot see each other's context or memory.
- New projects are persisted with provider `GEMINI` without the dashboard/API sending that value.
- Existing projects are backfilled to `GEMINI`; no project retains a model override.
- The model field is absent from ProjectConfig DTOs, validators, API/page props and create/edit UI.
- Provider is not exposed in the dashboard or consumer API; only Gateway resolves the model.
- Same Project but different channel identities cannot share memory.
- Project instructions update on the next turn without rebuilding a custom agent registry.
- Current MCP schemas are used; stale/missing discovery fails closed.
- Text response works with no MCP endpoint/tools.
- A tool request produces a native suspended proposal and performs zero MCP calls.
- Unsupported provider/configuration failure performs no tool call; the MVP accepts only `GEMINI`.
- The model is resolved from Gateway configuration and cannot be changed through ProjectConfig or the dashboard.
- Backend typecheck, build and focused Unit/Feature tests using fake model/MCP fixtures.

### F04-03 — Cierre de aprobación nativa y D06
- [x] Accepted by orchestrator: D06 closed with the native approval fixture and atomic receipt on the existing PostgreSQL test database; see HISTORY.

**Security gate verified.** F00-06 proved native suspension and sequential approvals, but `recoverResume({ runId })` replayed an uncertain side effect after a crash. F04-03 verified the Gateway guard with synthetic effects before any F05 execution.

**Depends on:** F04-01 and F04-02. **Blocks:** F05-01 through F05-04 until D06 is closed. **Worker:** medium; isolated fixture only.

**Allowed scope / artifacts:**
- `docs/plans/mvp/DECISIONS.md`
- Isolated PostgreSQL/Mastra fixture and focused tests only if exact paths are reserved.
- Owner-approved `tool_executions` migration, generated schema, `src/modules/mcp/infrastructure/models/tool_execution.model.ts`, and `src/modules/mcp/infrastructure/repositories/tool_execution.repository.ts`. Use the receipt contract in DATA_MODEL; keep the native suspension and exact arguments in Mastra.

**Required evidence:**
1. No approval-required MCP call occurs before explicit approval; eligible reads still require the dispatch guard.
2. Mastra is authoritative for the exact run, call, tool and arguments. Gateway binds the confirmation shown to the trusted project, conversation and actor, exact native call, original schema, effective endpoint and expiry using the minimal deterministic fingerprint specified in D06.
3. Changed arguments, original schema, effective endpoint, actor, authorization or an expired confirmation prevent reservation. Configuration edits with no effect on the authorized operation do not invalidate it.
4. Two concurrent confirmations result in at most one execution claim.
5. Each subsequent tool call independently applies the selective approval policy.
6. Restart between proposal and confirmation preserves the exact pending native run/proposal.
7. An uncertain result after dispatch is durable and is never automatically replayed by recovery.
8. Reconciliation can record a known outcome without dispatching the side effect again.
9. No direct execution path bypasses Gateway authorization.

**Implementation rule:** Use native Mastra approval, rejection and resume. The owner-approved `tool_executions` receipt is reserved atomically in PostgreSQL before the simulated side effect and records uncertainty until the known outcome is reconciled. Do not persist pending approvals or duplicate arguments, schemas, snapshots, history or approval decisions. Use only the existing test database and synthetic effects for D06 verification.

**Acceptance:** D06 is explicitly closed in DECISIONS with exact versioned API evidence, test results and the final persistence decision. If an invariant cannot be proved, F04-03 remains blocked and F05 execution must not start.

## Phase acceptance and manual verification

F04 is accepted only after all three tasks and D06 evidence are accepted. Orchestrator reviews every change, records exact files/commands/results in HISTORY and checks the task acceptance. Use synthetic fixtures and fake providers by default; real Gemini/MCP requests require owner authorization. No full browser automation or Docker environment unless a concrete persistence verification requires it. Roll back only task-owned changes; never delete shared PostgreSQL volumes.

## F05 prerequisite — owner-approved contract; native verification pending
F05 exposes to Mastra only tools discovered from the exact `projects.mcp_endpoint` resolved through authenticated Project scope. That endpoint is exclusively the project's public MCP surface; the project server controls its public tool set through standard `tools/list` and must not publish protected tools there. No per-tool allowlist, custom public annotation or new authorization table.

Mastra native per-tool approval must be selective: an explicitly present `readOnlyHint === true` skips user approval; `false` or absent requires native approval. Annotations never authorize tools; endpoint/project scope does. The project server is responsible for truthful read-only annotations. All tool calls, including eligible reads, still pass the same Gateway dispatch guard, current discovery/schema/endpoint/actor checks and atomic receipt. Protected tools are not passed to the agent in F05; they remain deferred to F07.

Verify native per-tool approval support with the locked Mastra version and focused PostgreSQL fixture tests. Preserve historical F04-03 evidence, memory, isolation and receipts. No second approval store or new table; no MCP dispatch until F05 connects the guarded executor.

- [ ] **Selective native approval.** Depends on F03's annotation mapping and the owner-approved D05 configured-endpoint trust contract. Pass only tools discovered from the authenticated Project's configured F05 public endpoint to Mastra. Use each tool's own approval setting and verify that generation and resume honor it. Return only neutral typed outcomes. Preserve the exact scoped pending call and native isolation. In a synthetic fixture, verify an eligible direct read does not suspend, each approval-required call suspends independently, and no protected tool is exposed; the configured endpoint's published catalog is the public tool surface even if an annotation is missing or false.

**Discovery checkpoint:** Locked `@mastra/core` 1.91.0 declares per-tool `requireApproval` and execution context `toolCallId` with optional `runId` in `dist/tools/types.d.ts`; the run/call-specific `approveToolCall` and `declineToolCall` are in `dist/agent/agent.d.ts`. The current adapter sets both tool-level and global approval to `true`. Three stdin probes with a synthetic model and no persistent storage (`node --input-type=module`) did not reach tool execution or suspension. These probes do not verify mixed direct/confirmed behavior, accurate execution context after restart, or the shared dispatch guard. Extend the focused PostgreSQL fixture when the D05 source and the F04 file reservation are settled.
