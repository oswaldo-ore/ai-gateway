# F05 — ORCHESTRATION
Stage 1 — controlled functional MVP
## Objective and observable result
Flujo texto público completo. Initial state: previous phase F04 accepted. Prerequisite: F04-03. Scope is only the tasks below; later stages excluded. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS, docs/backend/architecture/NAMING_CONVENTIONS.md, DEPENDENCY_RULES.md, TESTING_STRATEGY.md and artifact Quick Contracts relevant to listed files. All new paths proposed; existing config paths verified. No code in planning PR.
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
- [ ] Mastra loads native persistent conversation history for the current thread from F04; Gateway loads only its technical pending-operation state. Semantic recall across conversations is deferred. Retain the objective even when a different intermediate tool is needed.
- [ ] Distinguish confirmation/cancel/change/new intent; ambiguous text never authorizes. Replace pending proposal only after invalidation; one outstanding approval, not one business objective.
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

### F05-02 — Persistir aprobación exacta
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** D06 must settle authoritative approval storage, exact nonce/expiry and canonical binding, cancellation/modify transitions and DTO signatures. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
**Depends on:** F05-01. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/database/migrations/ — Ace-generated only: tool_executions (conditional) (see DATA_MODEL)`
- `apps/backend/src/modules/mcp/infrastructure/models/tool_execution (conditional).model.ts`
- `apps/backend/src/modules/mcp/infrastructure/repositories/tool_execution (conditional).repository.ts`
- `apps/backend/src/modules/mcp/application/actions/request_tool_confirmation.action.ts`
- `apps/backend/src/modules/mcp/application/dtos/request_tool_confirmation.dto.ts`
- `apps/backend/tests/unit/mcp/request_tool_confirmation.action.spec.ts`
- `apps/backend/src/modules/mcp/application/actions/cancel_tool_confirmation.action.ts`
- `apps/backend/src/modules/mcp/application/dtos/cancel_tool_confirmation.dto.ts`
- `apps/backend/tests/unit/mcp/cancel_tool_confirmation.action.spec.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — native persisted approval state; minimal receipt only if proven insufficient. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Bind exact canonical arguments, tool/schema/config revision and current Project MCP endpoint fingerprint and trusted identity; store only minimal technical state not already native.
- [ ] Allow intermediate tools after prior proposal is invalidated or completed; no business-specific state machine.
**Technical contract:** Use D06 native storage or approved receipt; bind project/conversation/sender/tool/schema/args/config revision/MCP endpoint fingerprint and expiry; present exact summary and explicit confirmation; one pending operation.
**Ordered contract integration:**
- [ ] Implement or verify: Use D06 native storage or approved receipt.
- [ ] Apply and verify: bind project/conversation/sender/tool/schema/args/config/connection revision and expiry.
- [ ] Apply and verify: present exact summary and explicit confirmation.
- [ ] Apply and verify: one pending operation.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Ambiguous reply no approval; modification invalidates; cancellation before claim. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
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
- [ ] Resume only matching suspended run; re-discover and revalidate before atomic claim; persist actual outcome; never replay uncertain dispatch.
**Technical contract:** Verify trusted sender, current revision, schema, protection, expiry and exact approval; atomic claim before tools/call; public only; persist result or uncertain; never auto retry ambiguous effects.
**Ordered contract integration:**
- [ ] Implement or verify: Verify trusted sender, current revision, schema, protection, expiry and exact approval.
- [ ] Apply and verify: atomic claim before tools/call.
- [ ] Apply and verify: public only.
- [ ] Apply and verify: persist result or uncertain.
- [ ] Apply and verify: never auto retry ambiguous effects.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. ADAPTER: map SDK calls/results/errors to existing neutral contract; no orchestration; fake SDK conformance tests.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Two simultaneous confirms one call; protected denied; changed args require new approval. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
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
- [ ] Feed actual result to native agent and continue original objective; ask only missing information; each subsequent tool requires new approval.
- [ ] Verify category lookup/create/expense fixture and equivalent inventory-domain fixture, including error, change and cancel; no business logic in Gateway.
- [ ] Verify complete text reply and intermediate tool sequence through independent Evolution/MCP fixtures, including restart and uncertain outcome.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Resume agent with sanitized result; each subsequent tool requires fresh approval; persist outbound and schedule delivery; cancel response; bounded steps.
**Ordered contract integration:**
- [ ] Implement or verify: Resume agent with sanitized result.
- [ ] Apply and verify: each subsequent tool requires fresh approval.
- [ ] Apply and verify: persist outbound and schedule delivery.
- [ ] Apply and verify: cancel response.
- [ ] Apply and verify: bounded steps.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. JOB: serialized IDs only, reconstruct DTO, one Action; duplicate delivery test; binding blocked by D02. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** End-to-end fixture text, public tool, cancel, modify, uncertain; no success before reliable result. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

## Phase acceptance and manual verification
Orchestrator reviews each task and phase regression; reproduce observable result above using isolated fixtures, verify negative cases and schema constraints. Real providers only user-authorized. No phase accepted until all task checkboxes and evidence are valid. Rollback own changes only; migrations reverse dependency order in disposable DB. Record blockers in HISTORY.
