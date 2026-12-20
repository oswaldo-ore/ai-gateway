# F05 — ORCHESTRATION
Stage 1 — controlled functional MVP
## Objective and observable result
Flujo texto público completo. F04-03 closes the D06 prerequisite; F05 implementation has not started and its task-specific gates still apply. Mastra owns native memory, tools, arguments, proposals, suspension, approval, rejection, resumption and result interpretation. Gateway owns trusted identity, isolation, channel communication, confirmation binding and dispatch safety. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md) and [D06](../DECISIONS.md). Read the root/backend AGENTS and applicable architecture Quick Contracts before dispatching any F05 task.
## Execution scope
The owner authorized the F03/F04 prerequisite refinements and F05-01–04 on `feature/f05-orchestration-refinement` (PR #12). F02 and F06 changes are documentation only. F05 uses synthetic Evolution, Gemini and MCP fixtures. No new tables, custom MCP annotations or connected-project business rules.

Before F05 dispatch: accept [F03 annotation mapping and the owner-approved D05 configured-endpoint trust contract](F03_MCP_INTEGRATION.md#f05-prerequisite--owner-approved-contract-implementationverification-pending), then accept [F04 selective native approval](F04_AI_AGENTS.md#f05-prerequisite--pending-refinement). F04-03 remains accepted for its historical mandatory approval fixture. F05 tasks remain serial until the task-specific contracts and exact file reservations are verified.

## F05 authorization and confirmation contract — owner approved

- The sole `projects.mcp_endpoint` configured by the authenticated Project administrator is the trust boundary for F05. Resolve it only from trusted Project scope; never accept a caller-supplied endpoint.
- The project MCP server controls the public tool surface by publishing tools through standard `tools/list`. Every tool returned by the configured endpoint is considered public for F05. A tool not returned is unavailable. No per-tool allowlist, operator-maintained registry, custom `public` annotation or tool-name inference.
- The endpoint must be exclusively public for F05. It must not expose protected tools. Protected MCP tools and delegated user authorization remain outside this phase until F07.
- `readOnlyHint === true` skips user confirmation only; false or absent requires confirmation. Annotations never grant authorization. The project owner is responsible for truthful hints; Gateway does not independently prove that a tool is read-only.
- Both direct and confirmed calls re-discover and validate the exact endpoint, tool identity, current schema and trusted actor, then pass through the same atomic `tool_executions` reservation immediately before dispatch. No path may bypass the receipt; uncertain effects are reconciled without replay.
- Confirmation/cancellation remains tied to the exact native Mastra proposal and trusted Evolution sender/conversation. Support explicit natural language and `/confirmar` / `/cancelar`, ten-minute expiry from presentation, reject ambiguous replies, and reject a pending proposal before processing changed intent. No cancellation after dispatch.

## Tasks

### F05-01 — Procesar mensaje y propuesta
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** D02 selected pg-boss per-key FIFO and bounded recovery; the handler remains responsible for idempotent effects. D06 and pre-dispatch review must settle the processing transaction, proposal result types, pending lookup and atomic outbound/processed transition, with typed contracts and exact integration paths.
**Depends on:** F04-03 and the F03/F04 prerequisite refinements above. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/src/modules/messaging/application/actions/process_message.action.ts`
- `apps/backend/src/modules/messaging/application/dtos/process_message.dto.ts`
- `apps/backend/tests/unit/messaging/process_message.action.spec.ts`
- `apps/backend/src/modules/messaging/infrastructure/jobs/process_message.job.ts`
- `apps/backend/src/modules/messaging/infrastructure/queues/whatsapp_inbound.queue.ts`
- `apps/backend/providers/messaging.provider.ts`
- `apps/backend/src/modules/messaging/infrastructure/models/message.model.ts`
- `apps/backend/src/modules/messaging/infrastructure/repositories/message.repository.ts`
- `apps/backend/tests/feature/messaging/process_message.spec.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** CUSTOM — Gateway ingress and trusted context orchestration; native Mastra generation. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Resolve verified project, sender and conversation. Mastra loads native history and pending runs in that scope, and chooses whether to reply or propose a tool. Use the existing per-conversation processing order; do not create a second pending-approval store.
- [ ] When a native proposal is already pending, return the scoped pending state without generating over it. F05-02 adds channel interpretation and binding; F05-03 connects approved execution.
- [ ] Bind a D02 consumer to the existing `whatsapp-inbound` queue; its published payload already contains project, account, identity, conversation and message IDs. Validate once at the Job boundary, then resolve those IDs as a single trusted scope in persistence before invoking the agent. Verify Compose via the existing backend service; a separate worker service needs its own reservation and compatibility proof.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Claim a scoped inbound message atomically. Return a typed outcome that distinguishes text, an exact native pending proposal, no-op duplicates and failures; use only tools discovered from the authenticated Project's configured F05 public MCP endpoint. The endpoint's tools/list is the project's public tool surface; protected tools are not exposed on it in F05. A committed outbound intent and the inbound processed marker must be atomic. Do not hold a database transaction open across Mastra or provider calls. The crash recovery protocol for the interval between native generation and the commit still needs proof.
**Ordered contract integration:**
- [ ] Implement or verify: Claim pending message/conversation atomically.
- [ ] Apply and verify: call agent.
- [ ] Apply and verify: text response or proposal.
- [ ] Apply and verify: exclude protected tools from the F05 public endpoint and from agent registration.
- [ ] Apply and verify: persist result/outbound before processed marker.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. JOB: serialized IDs only, reconstruct DTO, one Action; duplicate delivery test; binding blocked by D02. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Concurrent duplicate only one claim; crash recovery D02. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F05-02 — Vincular la confirmación a la propuesta nativa
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** Mastra is the authority for approvals and rejections. Before implementation, prove how a verified Evolution reply binds to exactly one presented proposal, including stale replies following replacement and restarts. The binding cannot rely on bare confirmation text or a sender-supplied digest. Authenticate or resolve the reference from trusted state under D06 and prove how the ten-minute presentation deadline is recovered.

The current `ReceiveWebhookDto` accepts `data.message.conversation` but exposes no reply-to reference. If the binding uses an Evolution quoted reply, verify the deployed event fields and reserve the webhook DTO, inbound persistence and their regression specs before dispatch.

**Depends on:** F05-01. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/src/modules/mcp/application/actions/request_tool_confirmation.action.ts`
- `apps/backend/src/modules/mcp/application/dtos/request_tool_confirmation.dto.ts`
- `apps/backend/tests/unit/mcp/request_tool_confirmation.action.spec.ts`
- `apps/backend/src/modules/mcp/application/actions/cancel_tool_confirmation.action.ts`
- `apps/backend/src/modules/mcp/application/dtos/cancel_tool_confirmation.dto.ts`
- `apps/backend/tests/unit/mcp/cancel_tool_confirmation.action.spec.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** NATIVE — persisted proposal, approval and rejection. GATEWAY — present the exact proposal and bind the channel confirmation. `tool_executions` is not used to store a pending approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Present the exact scoped native call. Bind the confirmation reference and ten-minute expiry from presentation to the D06 fingerprint; do not copy proposal data or decisions.
- [ ] Route unequivocal confirmation or cancellation (`/confirmar`, `/cancelar` or explicit natural language) to the bound call. Reject the old native proposal before processing changed intent.
- [ ] Reject ambiguous replies. Route cancellation to native rejection before reservation. A replacement or subsequent approval-required call needs fresh confirmation.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Ambiguous reply no approval; modification invalidates; cancellation before claim; ten-minute expiry; changed intent rejects old proposal; natural language and commands. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F05-03 — Ejecutar lecturas elegibles y llamadas confirmadas
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** The existing receipt repository exposes `register(proposal, expectedFingerprint)`, `reconcile(projectId, conversationId, receiptId, outcome)` and `find(projectId, conversationId, runId, toolCallId)`. These are the starting point for the shared dispatch boundary. The existing outcome permits a bounded receipt reference only; prove how the known sanitized tool result survives native continuation without copying it into the receipt. Before dispatch reserve all integration files and prove exact schema/policy revalidation and no replay on native recovery.
**Depends on:** F05-02. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/src/modules/mcp/application/actions/confirm_tool_execution.action.ts`
- `apps/backend/src/modules/mcp/application/dtos/confirm_tool_execution.dto.ts`
- `apps/backend/tests/unit/mcp/confirm_tool_execution.action.spec.ts`
- `apps/backend/src/modules/mcp/application/actions/execute_mcp_tool.action.ts`
- `apps/backend/src/modules/mcp/application/dtos/execute_mcp_tool.dto.ts`
- `apps/backend/tests/unit/mcp/execute_mcp_tool.action.spec.ts`
- `apps/backend/src/modules/mcp/infrastructure/adapters/mastra_mcp.adapter.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** CUSTOM — exact approval and authorization enforcement; native resume and Lucid atomic claim. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Re-discover through Mastra, revalidate native arguments against the original current schema, and check exact confirmation, trusted actor, expiry, public protection and operation-affecting changes. For approval-required calls, approve the matching native run and call; eligible reads bypass user approval only after the same policy checks.
- [ ] At the single authorized dispatch boundary, atomically reserve the exact call using the F04-03 receipt before `tools/call`. Record the known outcome if available; otherwise retain uncertainty and reconcile without dispatch. Neither direct calls nor native recovery may bypass that boundary.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. ADAPTER: map SDK calls/results/errors to existing neutral contract; no orchestration; fake SDK conformance tests.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Two simultaneous confirms one call; configured endpoint tools only; readOnlyHint true skips user approval; false/absent requires confirmation; changed hint fails closed to confirmation; protected endpoint/tool excluded; changed args require new approval. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F05-04 — Responder y continuar
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** D02/D06 must settle resume result contract, bounded steps, outbound scheduling and cancellation behavior. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
**Depends on:** F05-03. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/src/modules/messaging/application/actions/complete_message_processing.action.ts`
- `apps/backend/src/modules/messaging/application/dtos/complete_message_processing.dto.ts`
- `apps/backend/tests/unit/messaging/complete_message_processing.action.spec.ts`
- `apps/backend/src/modules/messaging/infrastructure/models/message.model.ts`
- `apps/backend/src/modules/messaging/infrastructure/repositories/message.repository.ts`
- `apps/backend/src/modules/messaging/infrastructure/jobs/deliver_message.job.ts`
- `apps/backend/tests/feature/messaging/complete_message_processing.spec.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — native tool result continuation and memory; no workflow engine. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Feed actual result to native agent and continue original objective; ask only missing information; each subsequent tool independently applies D05/D06.
- [ ] Verify a synthetic public-tool sequence, including error, change and cancel; no business logic in Gateway.
- [ ] Verify complete text reply and intermediate tool sequence through independent Evolution/MCP fixtures, including restart and uncertain outcome.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Mastra consumes and interprets the sanitized known result and manages continuation with bounded steps. Gateway persists and schedules outbound messages and reports uncertainty without asserting success. Every subsequent call independently applies D05/D06.
**Ordered contract integration:**
- [ ] Implement or verify: Resume agent with sanitized result.
- [ ] Apply and verify: each subsequent approval-required tool requires fresh approval.
- [ ] Apply and verify: persist outbound and schedule delivery.
- [ ] Apply and verify: cancel response.
- [ ] Apply and verify: bounded steps.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. JOB: serialized IDs only, reconstruct DTO, one Action; duplicate delivery test; binding blocked by D02. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** End-to-end fixture text, public tool, cancel, modify, uncertain; no success before reliable result. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

## Phase acceptance and manual verification
Orchestrator reviews each task and phase regression; reproduce observable result above using isolated fixtures, verify negative cases and schema constraints. Real providers only user-authorized. No phase accepted until all task checkboxes and evidence are valid. Rollback own changes only; migrations reverse dependency order in disposable DB. Record blockers in HISTORY.
