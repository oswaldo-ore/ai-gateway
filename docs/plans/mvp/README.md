# AI Gateway MVP — incremental execution plan
Status: F00–F04 baseline tasks are accepted within the scope recorded in [HISTORY](HISTORY.md). The F03/F04 selective approval prerequisites and F05 have separate acceptance. F01 delivers the Gateway admin dashboard in AdonisJS + Inertia + React/TypeScript with a single Projects module; Project and ProjectConfig are managed together through create/edit modals. F03 adds an optional `projects.mcp_endpoint` input to those modals; accepted F03-02 resolves the authenticated Project endpoint and discovers current MCP tools without persisting a catalog. F02 provides the multiproject WhatsApp REST/Evolution integration; it adds no WhatsApp dashboard or conversation UI. Gateway owns the direct Evolution HTTP bridge, instance lifecycle, webhook synchronization and project-facing REST; `EVOLUTION_API_URL` must be an absolute HTTP or HTTPS URL with a hostname (syntax validation only), and Evolution URL/API key are backend environment settings, not database/admin settings. Consumers own interfaces and business rules.
Read [requirements](REQUIREMENTS.md), [flow](FUNCTIONAL_FLOW.md), [data model](DATA_MODEL.md), [decisions](DECISIONS.md), [traceability](TRACEABILITY.md) and [history](HISTORY.md). Architecture and AGENTS.md remain authoritative.
## Stages
- Stage 1: F00–F06, controlled text/public-tool vertical slice, initial administrative dashboard in F01, user manual E2E at F06.
- Stage 2: F07–F11, protected tools, optional semantic memory/RAG evaluation, debounce, audio and advanced operational screens extending the F01 dashboard. F11 does not rebuild the base dashboard or project administration.
- Stage 3: F12–F15, hardening and final acceptance.
## Minimum scope per task
Each task has ordered implementation substeps. The task acceptance checkbox remains the sole scheduling authority; only the orchestrator checks verified substeps and accepts the task, using one HISTORY event per task. Workers report evidence, never edit progress. Before dispatch identify minimum outcome, native reuse, necessary artifacts, deferred capabilities and verification; reserve exact files and resolve material contract gaps first. Native persistent conversational memory is part of F04–F06. Semantic memory/RAG, embeddings and vector storage are deferred; F08 may evaluate them only if measured need justifies the additional scope.
## Execution contract
F04-01 through F04-03 are authorized for coordinated local implementation and verification, including the minimal D06 execution receipt and its isolated tests. F05 refinement branch authorizes documentation reconciliation, focused F03/F04 prerequisites and F05 implementation subject to existing gates and exact reservations. The owner has authorized local F06-01 synthetic tests, Compose preparation and a separate local Docker verification stack, with README guidance for checking the project's MCP catalog. Publication is authorized on `feature/f06` in a new pull request; F06-02 manual acceptance remains separately gated.

Use create-plan, execute-plan, resume-plan, testing, review, audit and atomic-commits as applicable. Orchestrator alone accepts tasks and updates the single task checkbox and HISTORY. Maximum two workers, verified low/medium profiles, three attempts total before escalation. All tasks default serial until exact disjoint file reservations and isolated mutable resources are verified; no concurrent writes to routes, migrations, lockfile, generated schemas or shared test DB. No execution beyond authorized scope. No live calls except user-authorized manual E2E. Use actual backend scripts from apps/backend: npm run typecheck, npm run build, npm test, npm run codegen; inspect Ace help before filtered test/generator commands. Every new Action has Unit coverage; every feature has Feature coverage. Record exact commands, exit codes, counts, blockers and next eligible task in HISTORY, not separate checkpoints. Roll back only own unaccepted changes; migration rollback only isolated DB, never shared data. No remote implementation commits without approval.
## Phase index
- [F00 TECHNICAL_SETUP](stage-01-functional/F00_TECHNICAL_SETUP.md)
- [F01 PROJECTS](stage-01-functional/F01_PROJECTS.md)
- [F02 EVOLUTION_WHATSAPP](stage-01-functional/F02_EVOLUTION_WHATSAPP.md)
- [F03 MCP_INTEGRATION](stage-01-functional/F03_MCP_INTEGRATION.md)
- [F04 AI_AGENTS](stage-01-functional/F04_AI_AGENTS.md)
- [F05 ORCHESTRATION](stage-01-functional/F05_ORCHESTRATION.md)
- [F06 FUNCTIONAL_ACCEPTANCE](stage-01-functional/F06_FUNCTIONAL_ACCEPTANCE.md)
- [F07 DELEGATED_AUTH](stage-02-extensions/F07_DELEGATED_AUTH.md)
- [F08 CONVERSATIONS_MEMORY](stage-02-extensions/F08_CONVERSATIONS_MEMORY.md)
- [F09 ASYNC_PROCESSING](stage-02-extensions/F09_ASYNC_PROCESSING.md)
- [F10 AUDIO](stage-02-extensions/F10_AUDIO.md)
- [F11 FRONTEND](stage-02-extensions/F11_FRONTEND.md)
- [F12 VALIDATION_SECURITY](stage-03-reliability/F12_VALIDATION_SECURITY.md)
- [F13 IDEMPOTENCY_CONCURRENCY](stage-03-reliability/F13_IDEMPOTENCY_CONCURRENCY.md)
- [F14 RECOVERY_OBSERVABILITY](stage-03-reliability/F14_RECOVERY_OBSERVABILITY.md)
- [F15 FINAL_ACCEPTANCE](stage-03-reliability/F15_FINAL_ACCEPTANCE.md)

## Native-first, controlled coupling (mandatory)
Order: native framework capability; compatible official package; existing repository component; justified external dependency; custom implementation last. No new dependency or architecture exception without owner approval. Preserve all normative artifact boundaries, Quick Contracts, naming, shared DTO/Search foundations and approved concrete repository/DI/Vine exceptions. SDK-specific types stay at infrastructure integration boundaries; no speculative portability wrappers. Before assigning each task resolve D12 evidence and exact file reservations; workers do not choose architecture. If a native facility conflicts with a standard, cite the exact section, compare compatible alternatives, propose minimum change and stop for approval. Keep only the minimal channel-provider boundary needed by the current implementation. Evolution is the only implemented provider; Telegram and other channels are future work, not MVP implementation.

## Docker execution baseline
F00-02 delivers root Dockerfile, compose.yaml, .dockerignore and runtime env contract; F06 accepts the full Docker vertical slice. Backend + PostgreSQL only initially; Evolution is reached through the configured `EVOLUTION_API_URL` and may be hosted independently. D13 defines Docker, persistence, commands and MCP network/security requirements; F02 does not require Evolution to join a shared Docker network. All subsequent phases preserve Compose compatibility; the F01 admin dashboard is part of the initial backend application; later frontend work extends it only when its phase requires it. No new task IDs; F00-02 is serial and owns deployment files.

Develop and run AdonisJS, Mastra, Japa, typecheck and build locally using Node 24, npm 10.9.4 and isolated PostgreSQL 17. Run only PostgreSQL in Docker if a suitable isolated local instance is unavailable. Use `apps/backend/.env.example` as the single backend template and `.env.test` for test differences. Keep Dockerfile and Compose compatible; use Docker for explicit infrastructure gates and full MVP validation at F06, without duplicating local checks.

## Audit correction execution rule
D02/D05/D06/D13 closure table in DECISIONS is authoritative for dependencies. Read each task's technical contract and ordered integration together; generic preparation/reporting belongs to this execution contract, not repeated checkboxes. Artifact Quick Contracts remain normative. Before dispatch resolve exact typed signatures/fields from listed DTOs, DATA_MODEL and approved protocol evidence; missing signatures block rather than authorize invention.

## Final executability classification
READY means specification requires no new design decision, not that predecessors are accepted. RESEARCH authorizes only specified investigation after predecessors and execution approval; no implementation until owner/orchestrator records accepted result and concrete dependent contracts. BLOCKED means no implementation assignment until named gaps are resolved in the existing task, including exact paths, signatures, validation, transactions and test cases as applicable. Orchestrator alone changes classifications and records evidence in HISTORY. F02 is next after explicit owner authorization and its own contract and compatibility checks.
