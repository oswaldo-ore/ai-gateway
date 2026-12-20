# F05 — ORCHESTRATION
Stage 1 — controlled functional MVP
## Objective and observable result
Flujo texto público completo. F04-03 closes the D06 prerequisite; F05 implementation has not started and its task-specific gates still apply. Mastra owns native memory, tools, arguments, proposals, suspension, approval, rejection, resumption and result interpretation. Gateway owns trusted identity, isolation, channel communication, confirmation binding and dispatch safety. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md) and [D06](../DECISIONS.md). Read the root/backend AGENTS and applicable architecture Quick Contracts before dispatching any F05 task.
## Owner-approved refinement — implementation pending

- F02: remove F02-07 WhatsApp dashboard from MVP; preserve REST and Evolution integration.
- F03 prerequisite: preserve optional MCP annotations. Authorized public tools from the trusted configured project MCP with explicit readOnlyHint=true may execute directly; false, absent or untrusted classification requires confirmation. Protected or unknown protection remains blocked.
- F04 prerequisite: selective native Mastra approval; preserve memory, isolation and existing receipt. Historical acceptance does not prove the new policy.
- F05: natural-language confirmation or /confirmar; natural-language cancellation or /cancelar; ten-minute expiry from proposal presentation. Ambiguous replies never approve. Changed intent rejects the pending native proposal before processing the new intent.
- Direct and confirmed calls share authorization, schema revalidation, atomic receipt and no-replay boundary. Revalidate classification before dispatch; subsequent calls apply the same policy.
- F05 uses simulated Evolution and MCP; real integrations belong to F06. No new tables, custom annotations, consumer changes or business logic.
- Before implementation reconcile F02–F06, D05/D06, REQUIREMENTS, FUNCTIONAL_FLOW, DATA_MODEL, HISTORY and affected traceability references. Reserve exact prerequisite paths and verify native APIs. Existing task gates remain blocked until resolved.

## Tasks

### F05-01 — Procesar mensaje y propuesta
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** D02 selected pg-boss per-key FIFO and bounded recovery; the handler remains responsible for idempotent effects. D06 and pre-dispatch review must settle the processing transaction, proposal result types, pending lookup and atomic outbound/processed transition, with typed contracts and exact integration paths.
**Depends on:** F04-03. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/src/modules/messaging/application/actions/process_message.action.ts`
- `apps/backend/src/modules/messaging/application/dtos/process_message.dto.ts`
- `apps/backend/tests/unit/messaging/process_message.action.spec.ts`
- `apps/backend/app/jobs/process_message.job.ts`
- `apps/backend/src/modules/messaging/infrastructure/models/message.model.ts`
- `apps/backend/src/modules/messaging/infrastructure/repositories/message.repository.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** CUSTOM — Gateway ingress and trusted context orchestration; native Mastra generation. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Resolve verified project, sender and conversation. Mastra loads native history and pending runs in that scope, and chooses whether to reply or propose a tool. Use the existing per-conversation processing order; do not create a second pending-approval store.
- [ ] Route explicit confirmation or cancellation (natural language or /confirmar and /cancelar) to the exact native call. Ambiguous text never authorizes; changed intent rejects the old pending proposal before processing the new intent.
- [ ] Run inbound processing in Compose; use selected D02 mechanism; add worker service only if required, reserve compose.yaml and exact worker entrypoint before dispatch.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Claim pending message/conversation atomically; call agent; text response or proposal; block protected tools; persist result/outbound before processed marker.
**Ordered contract integration:**
- [ ] Implement or verify: Claim pending message/conversation atomically.
- [ ] Apply and verify: call agent.
- [ ] Apply and verify: text response or proposal.
- [ ] Apply and verify: block protected tools.
- [ ] Apply and verify: persist result/outbound before processed marker.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. JOB: serialized IDs only, reconstruct DTO, one Action; duplicate delivery test; binding blocked by D02. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Concurrent duplicate only one claim; crash recovery D02. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F05-02 — Vincular la confirmación a la propuesta nativa
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** Mastra is the authority for approvals and rejections. Before implementation, the orchestrator must settle the channel confirmation reference and expiry, typed contracts and exact affected paths under D06.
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
- [ ] Reject ambiguous replies. Route cancellation to native rejection before reservation. A replacement or subsequent approval-required call needs fresh confirmation.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Ambiguous reply no approval; modification invalidates; cancellation before claim; ten-minute expiry; changed intent rejects old proposal; natural language and commands. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F05-03 — Confirmar y ejecutar
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** D05/D06 must settle atomic claim API, current schema/config checks, actual result/uncertain mapping and no-replay transaction boundary. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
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
**Tests and acceptance:** Two simultaneous confirms one call; eligible read direct; missing/false hint requires confirmation; changed hint fails closed; protected denied; changed args require new approval. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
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
- `apps/backend/app/jobs/deliver_message.job.ts`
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
