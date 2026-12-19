# F04 — AI_AGENTS
Stage 1 — controlled functional MVP
## Objective and observable result
Agente Gemini propone herramientas sin ejecutarlas. Initial state: previous phase F03 accepted. Prerequisite: F03-03. Scope is only the tasks below; later stages excluded. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS, docs/backend/architecture/NAMING_CONVENTIONS.md, DEPENDENCY_RULES.md, TESTING_STRATEGY.md and artifact Quick Contracts relevant to listed files. All new paths proposed; existing config paths verified. No code in planning PR.
## Tasks

### F04-01 — Composición Mastra y Gemini
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F03-03. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/package.json`
- `package-lock.json`
- `package.json`
- `apps/backend/providers/ai.provider.ts`
- `apps/backend/adonisrc.ts`
- `apps/backend/start/env.ts`
- `apps/backend/src/modules/ai/infrastructure/adapters/mastra_agent.adapter.ts`
- `apps/backend/src/modules/ai/application/contracts/agent_provider.contract.ts`
**Implementation and technical contract:** Use verified D06 APIs, move dependency ownership only if needed; Gemini secret from env; bounded time/token/steps; native agent execution with tools intercepted.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** No auto tools/call; fake model; no credential in prompt. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F04-02 — Agente por proyecto
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F04-01. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/src/modules/ai/application/actions/generate_agent_reply.action.ts`
- `apps/backend/src/modules/ai/application/dtos/generate_agent_reply.dto.ts`
- `apps/backend/tests/unit/ai/generate_agent_reply.action.spec.ts`
- `apps/backend/src/modules/ai/infrastructure/adapters/mastra_agent.adapter.ts`
**Implementation and technical contract:** Input trusted project/conversation, normalized text and discovered schemas; output discriminated text or pending tool proposal with typed JSON arguments; load active config; minimal persisted context from messages.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Different prompts isolated; invalid model/provider failure no tool execution. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F04-03 — Aprobación nativa spike
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F04-02. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `docs/plans/mvp/DECISIONS.md`
- `isolated fixture`
**Implementation and technical contract:** Demonstrate suspend/resume, exact argument binding, restart, multi-step approval and tool interception with fake MCP; select native storage or conditional receipt.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** No direct execution bypass; unresolved D06 blocks F05. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

## Phase acceptance and manual verification
Orchestrator reviews each task and phase regression; reproduce observable result above using isolated fixtures, verify negative cases and schema constraints. Real providers only user-authorized. No phase accepted until all task checkboxes and evidence are valid. Rollback own changes only; migrations reverse dependency order in disposable DB. Record blockers in HISTORY.
