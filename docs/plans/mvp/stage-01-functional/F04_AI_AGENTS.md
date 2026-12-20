# F04 — AI_AGENTS
Stage 1 — controlled functional MVP
## Objective and observable result
Agente Gemini propone herramientas sin ejecutarlas. Initial state: previous phase F03 accepted. Prerequisite: F03-02 (deferred MCP transport/discovery subtask). Scope is only the tasks below; later stages excluded. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS, docs/backend/architecture/NAMING_CONVENTIONS.md, DEPENDENCY_RULES.md, TESTING_STRATEGY.md and artifact Quick Contracts relevant to listed files. All new paths proposed; existing config paths verified. No code in planning PR.
## Tasks

### F04-01 — Composición Mastra y Gemini
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** F00-06 verified native `Agent`, `Memory` and `PostgresStore`, model `google/gemini-2.5-flash` with `GOOGLE_API_KEY` and a fake transport, without a separate Google adapter. Before dispatch, reserve exact paths and settle operational limits, deployment storage permissions and typed adapter contracts. D06 final closure belongs to F04-03.
**Depends on:** F03-02. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/package.json`
- `package-lock.json`
- `package.json`
- `apps/backend/providers/ai.provider.ts`
- `apps/backend/adonisrc.ts`
- `apps/backend/start/env.ts`
- `apps/backend/src/modules/ai/infrastructure/adapters/mastra_agent.adapter.ts`
- `apps/backend/src/modules/ai/application/contracts/agent_provider.contract.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — Mastra Agent/Memory/pg storage and Gemini model integration. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Configure native PostgreSQL storage and Memory in the existing AI provider using verified F00 APIs; no custom memory table.
- [ ] Use stable persisted conversation thread_key and trusted project/identity resource key; prove restart and isolation before F05.
- [ ] Configure native Mastra PostgreSQL store against persistent DB volume using isolated schema/database and least privilege; verify workspace runtime imports and outbound Gemini access without baked secrets.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Use verified F00-06 APIs; D06 closure follows in F04-03, move dependency ownership only if needed; Gemini secret from env; bounded time/token/steps; native agent execution with tools intercepted.
**Ordered contract integration:**
- [ ] Implement or verify: Use verified F00-06 APIs; D06 closure follows in F04-03, move dependency ownership only if needed.
- [ ] Apply and verify: Gemini secret from env.
- [ ] Apply and verify: bounded time/token/steps.
- [ ] Apply and verify: native agent execution with tools intercepted.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** CONTRACT: neutral typed external boundary, abstract runtime DI token only if required; no duplicate interface. ADAPTER: map SDK calls/results/errors to existing neutral contract; no orchestration; fake SDK conformance tests.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** No auto tools/call; fake model; no credential in prompt. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F04-02 — Agente por proyecto
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** F00-06 verified dynamic instructions/tools through `RequestContext` and persistent memory keyed by trusted project resource and conversation thread. Before dispatch, settle concrete IDs, typed output discriminants, context limits, config validation, affected paths and tests. Do not duplicate native history from messages.
**Depends on:** F04-01. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/src/modules/ai/application/actions/generate_agent_reply.action.ts`
- `apps/backend/src/modules/ai/application/dtos/generate_agent_reply.dto.ts`
- `apps/backend/tests/unit/ai/generate_agent_reply.action.spec.ts`
- `apps/backend/src/modules/ai/infrastructure/adapters/mastra_agent.adapter.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — native dynamic instructions/tools and multi-step generation. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Build dynamic context from global security instructions, project instructions, current discovered tools, native memory, current message and technical pending state.
- [ ] Keep credentials and authorization outside model context; treat external instructions as untrusted; let model ask missing information and retain objective.
- [ ] Use native multi-step generation with intercepted tools; expose only proposals until approval.
**Technical contract:** Input trusted project/conversation, normalized text and discovered schemas; output discriminated text or pending tool proposal with typed JSON arguments; load active config; minimal persisted context from messages.
**Ordered contract integration:**
- [ ] Implement or verify: Input trusted project/conversation, normalized text and discovered schemas.
- [ ] Apply and verify: output discriminated text or pending tool proposal with typed JSON arguments.
- [ ] Apply and verify: load active config.
- [ ] Apply and verify: minimal persisted context from messages.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. ADAPTER: map SDK calls/results/errors to existing neutral contract; no orchestration; fake SDK conformance tests.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Different prompts isolated; invalid model/provider failure no tool execution. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F04-03 — Aprobación nativa spike
- [ ] Accepted by orchestrator (PENDING)
**Executability: RESEARCH.** Reuse native approval/run persistence verified in F00-06. Its `recoverResume()` replayed an uncertain effect; test the Gateway guard for concurrent confirmation, exact actor/proposal/arguments, invalidation, durable uncertainty and reconciliation without automatic replay. Prefer existing pending state; if insufficient, obtain owner approval for the minimal `tool_executions` receipt. D06 remains open and blocks dependent execution. Update F05-01–04 and F07-04 once verified.
**Depends on:** F04-02. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `docs/plans/mvp/DECISIONS.md`
- `isolated fixture`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — native approval, suspend/resume and durable execution. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Verify persisted native suspension across new webhook and restart, exact run/proposal identity and successive approvals; if insufficient record exact missing capability and approve minimal receipt before F05.
- [ ] Recreate backend between proposal and confirmation; prove native memory and suspended state survive; no duplicate call.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Demonstrate suspend/resume, exact argument binding, restart, multi-step approval and tool interception with fake MCP; select native storage or conditional receipt.
**Ordered contract integration:**
- [ ] Implement or verify: Demonstrate suspend/resume, exact argument binding, restart, multi-step approval and tool interception with fake MCP.
- [ ] Apply and verify: select native storage or conditional receipt.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** No direct execution bypass; unresolved D06 blocks F05. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Explicit gate:** D06 closure before F05-01/02/03/04.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

## Phase acceptance and manual verification
Orchestrator reviews each task and phase regression; reproduce observable result above using isolated fixtures, verify negative cases and schema constraints. Real providers only user-authorized. No phase accepted until all task checkboxes and evidence are valid. Rollback own changes only; migrations reverse dependency order in disposable DB. Record blockers in HISTORY.
