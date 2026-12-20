# F08 — CONVERSATIONS_MEMORY
Stage 2
## Objective and observable result
Evaluate semantic memory/RAG as an optional later extension to F04's native persistent conversational memory. Initial state: previous phase accepted; prerequisite F07-04. Scope only listed tasks; no future channels or external business logic. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS and applicable architecture NAMING_CONVENTIONS, DEPENDENCY_RULES, TESTING_STRATEGY and artifact Quick Contracts. Proposed paths subject to compatibility gates.
## Tasks

### F08-01 — Evaluate advanced native memory
- [ ] Accepted by orchestrator (PENDING)
**Executability: RESEARCH.** Compare F04's persistent conversational-memory baseline with native semantic recall/embeddings, working memory, Observational Memory or summarization only if measured need. Record token/context measurements, isolation/restart and cost; no new vector service by default. Accept no-change if no demonstrated benefit; owner approves any optimization and updates F08-02.
**Depends on:** F07-04. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `apps/backend/providers/ai.provider.ts`
- `apps/backend/src/modules/ai/infrastructure/adapters/mastra_agent.adapter.ts`
- `apps/backend/start/env.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** DEFERRED — semantic recall/RAG, embeddings/vector storage, working memory, Observational Memory and advanced summaries until measured need and owner approval. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Measure existing F04 native memory context size, latency and retention using synthetic histories; do not recreate basic memory.
- [ ] Evaluate native semantic recall/RAG, embeddings/vector storage, working memory, Observational Memory and summarization only if measured need. Prefer Mastra-native capabilities; do not build a custom memory or embedding pipeline.
**Technical contract:** Basic storage already accepted in F04. Evaluate measured optimization only.
**Ordered contract integration:**
- [ ] Implement or verify: Basic storage already accepted in F04. Evaluate measured optimization only.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ADAPTER: map SDK calls/results/errors to existing neutral contract; no orchestration; fake SDK conformance tests.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** Evidence-based decision; basic memory regression passes. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

### F08-02 — Apply justified context optimization
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** F08-01 must select no-change or exact native optimization/config, test and artifact scope. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
**Depends on:** F08-01. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `apps/backend/src/modules/ai/application/actions/generate_agent_reply.action.ts`
- `apps/backend/src/modules/ai/application/dtos/generate_agent_reply.dto.ts`
- `apps/backend/tests/unit/ai/generate_agent_reply.action.spec.ts`
- `apps/backend/src/modules/messaging/application/actions/process_message.action.ts`
- `apps/backend/src/modules/messaging/application/dtos/process_message.dto.ts`
- `apps/backend/tests/unit/messaging/process_message.action.spec.ts`
- `apps/backend/src/modules/ai/infrastructure/adapters/mastra_agent.adapter.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** DEFERRED — optional native context optimization only after approval. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Apply only approved native optimization if evidence warrants; otherwise record no-change decision and regression evidence.
- [ ] Verify context continuity, isolation, pending approvals, retrieval quality and token budget. Any pgvector/embedding infrastructure requires explicit approval before implementation.
- [ ] If optimization approved, verify persistent storage survives container recreation; no new vector service without approval.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Optimize only if justified; otherwise no implementation.
**Ordered contract integration:**
- [ ] Implement or verify: Optimize only if justified.
- [ ] Apply and verify: otherwise no implementation.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. ADAPTER: map SDK calls/results/errors to existing neutral contract; no orchestration; fake SDK conformance tests.
**Excluded:** unrelated changes, future features, live automated calls. For discovery scopes, reserve exact files before implementation; additional DTOs/public-api/Feature specs require orchestrator reservation.
**Tests and acceptance:** Context limits, no credentials, pending operation survives restart. Each new Action requires dedicated Unit happy/failure coverage; Feature tests actual entry point, persistence, authorization and negative cases as applicable. Backend commands from apps/backend: npm run typecheck, npm run build, npm test; migration tasks isolated Ace status/run/rollback/reapply. Frontend commands must be verified after framework selection. Discovery tasks record exact evidence, not invented results.
**Blockers:** unresolved gate, incompatible API, missing dependency, unsafe destination or scope expansion; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next action in HISTORY.

## Phase acceptance and manual verification
Review all task evidence, run applicable regression, reproduce objective with synthetic fixtures; user performs real E2E only when authorized. Rollback own changes only, migrations reverse dependency order in disposable DB. No phase acceptance without valid evidence and all task checkboxes. Record blockers in HISTORY.
