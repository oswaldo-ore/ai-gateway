# F06 — FUNCTIONAL_ACCEPTANCE
Stage 1 — controlled functional MVP
## Objective and observable result
Controlled real-world acceptance test. Initial state: previous phase F05 accepted. Prerequisite: F05-04. Scope is only the tasks below; later stages excluded. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS, docs/backend/architecture/NAMING_CONVENTIONS.md, DEPENDENCY_RULES.md, TESTING_STRATEGY.md and artifact Quick Contracts relevant to listed files. All new paths proposed; existing config paths verified. No code in planning PR.
## Tasks

### F06-01 — Vertical regression and tenant isolation
- [ ] Accepted by orchestrator (PENDING)
**Executability: synthetic regression and isolated Docker verification authorized.** Reuse the accepted F02-01, D05 and F05-01–04 contracts. The full backend suite on `cee3be1` passed 162/162 on isolated PostgreSQL.
**Depends on:** F05-04. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/tests/feature/messaging/functional_flow.spec.ts`
- `apps/backend/tests/feature/projects/isolation.spec.ts`
- `apps/backend/tests/feature/mcp/tool_dispatch_guard.spec.ts` — restore the tool-limit environment after the pre-existing regression test so it cannot affect later scenarios.
- `compose.yaml`, `apps/backend/.env.example`, `README.md` and `docs/DOCKER.md` — wire the existing backend configuration, wait for readiness, and document startup and MCP catalog verification. Reuse D02 PostgreSQL/pg-boss and keep Evolution's Redis in its own stack.
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Synthetic fixture contract:** `functional_flow.spec.ts` uses `POST /api/v1/webhooks/evolution` with `x-gateway-webhook-secret`, bound `instance`, `event: 'messages.upsert'`, `data.key.{id,remoteJid,fromMe:false}`, `data.message.conversation`, and `data.contextInfo.stanzaId` for quoted replies. A valid webhook returns 202. For the expense flow use `50 Bs` then `transporte`; for inventory use `agrega 2 unidades` then `cuadernos`. Each uses one public read (`readOnlyHint: true`) and two public mutations (false/omitted hint), with zero mutation effects until their own exact quoted confirmation. Observe outbound provider acceptance as `SENT`, uncertainty as no replay, and duplicate input as no additional effect. `isolation.spec.ts` checks two project credentials, catalogs/instructions, distinct senders and restart against scoped PostgreSQL memory. Reuse direct boundary evidence from existing F01–F05 specs where it already covers a criterion.
**Requirement evidence:**
| Requirement | Evidence |
|---|---|
| R01–R03 | `isolation.spec.ts` for tenant-scoped credentials, accounts and MCP catalogs; `whatsapp_accounts.spec.ts` for provision/QR; `admin_projects.spec.ts` for endpoint configuration. |
| R04 | `functional_flow.spec.ts` and `mastra_memory.spec.ts` exercise native Mastra and intercepted Gemini requests. |
| R05–R06 | `project_mcp_discovery.spec.ts` rejects an auth-required catalog; `functional_flow.spec.ts` runs the eligible read and two independently approved public mutations through the guard. The Project owns the public catalog; protected execution is deferred. |
| R07–R08 | `evolution_webhooks.spec.ts`, `whatsapp_messages.spec.ts`, `admin_projects.spec.ts` and `project_tokens.spec.ts` cover the Evolution callback, REST, admin and CLI boundaries. |
| R09–R12 | Accepted D02 and F02/F05 evidence; `functional_flow.spec.ts` checks durable queue deduplication and receipt states; `tool_dispatch_guard.spec.ts`, `mastra_mcp_dispatch.spec.ts` and `complete_message_processing.spec.ts` verify uncertainty and one-shot effects. |
| R13–R15 | `isolation.spec.ts` verifies scoped instructions, live catalog refresh and persisted memory across adapter recreation. `functional_flow.spec.ts` verifies successive approvals; `tool_confirmation.spec.ts` verifies exact quote, cancellation, ambiguity and expiry. |
| R16 | Delegated login remains F07. |
| R17 | Compose verification pending for F06-01; user-run provider verification remains F06-02. |
**Native capability / controlled coupling:** REUSE — installed Japa Runner 5.4.0 `test(...)` and API Client 3.2.1 `client.post(...).header(...).json(...)`; Lucid 22.5.1 and pg-boss 12.43.0 in the existing test lifecycle. Mastra Core 1.91.0 `generate`, `approveToolCallGenerate` and scoped suspended-run APIs, MCP 2.13.2, Memory 1.45.0 and PostgresStore 1.41.1 reuse prior F05 verification. See [F05 evidence](../HISTORY.md) and [D12](../DECISIONS.md). Start the existing Feature HTTP server against the isolated `ai_gateway_test` database; intercept all provider traffic or use a local fixture. No new adapter or production contract.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [x] Verify two projects with distinct instructions/tools, dynamic discovery after tool add/remove, two senders and memory after restart.
- [x] Exercise multi-webhook expense fixture: 50 Bs → missing category → eligible read-only lookup without approval → create approval → register approval; repeat equivalent inventory fixture.
- [ ] Verify no repeated valid data request, no fabricated success and independent policy per call. The configured F05 endpoint publishes only the project's public tools; verify protected tools are not exposed there. `readOnlyHint === true` skips user confirmation; false or absent requires confirmation. Exercise the common dispatch guard on both paths.
- [ ] Verify ten-minute expiry, changed intent, explicit natural language and commands, ambiguous replies, modified arguments, injected instructions, no secrets in memory and no replay after uncertain dispatch.
- [ ] Verify build, compose startup, health, PostgreSQL, migrations, CLI, independent REST, Evolution webhook using the authentication mechanism confirmed in F02-01, authorized internal MCP, fake Gemini, memory persistence after recreation, secret-free image, no fixed IP/local paths and tenant isolation; record evidence per item.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Fake Evolution/Gemini/MCP: create two projects, QR, text, discover, approve, cancel, no protected tools exposed on the F05 endpoint, duplicate, cross-project denied; run full backend tests.
**Ordered contract integration:**
- [ ] Implement or verify: Fake Evolution/Gemini/MCP: create two projects, QR, text, discover, approve, cancel, protected blocked, duplicate, cross-project denied.
- [x] Apply and verify: run full backend tests.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** All required checks pass; no live traffic. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** the full Japa suite passed 165/165. The Compose baseline passed; discovery against the user's actual MCP server requires its endpoint. The remaining end-to-end Compose/provider evidence is pending. See [HISTORY](../HISTORY.md).
**Checkpoint:** Compose builds and starts the backend with PostgreSQL privately networked. It waits for `/health`, passes the Gemini configuration and tool limit, and serves the backend alias `ai-gateway` to the integration network. The [Docker guide](../../../DOCKER.md#verifica-el-servidor-mcp) documents how to run catalog discovery with the production MCP client without executing tools.

### F06-02 — Manual end-to-end procedure
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED until F06-01 acceptance and separate authorization.** Verification-only task; use accepted dependency evidence and existing tests/phase document. Record exact commands/results or user evidence; stop on failure.
**Depends on:** F06-01. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `docs/plans/mvp/stage-01-functional/F06_FUNCTIONAL_ACCEPTANCE.md`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** REUSE — existing manual E2E procedure; no new test framework. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] User manual E2E includes multi-turn memory, restart and eligible read-only tool and separately confirmed mutation tools; record evidence for each scenario.
- [ ] User manual E2E in Docker: real Evolution WhatsApp text, Gemini, MCP discovery and direct eligible read and independent mutation approvals; restart between turns; verify external project connectivity and persistence; record user results, no live automated calls.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Prepare isolated real Evolution/Gemini/MCP public harmless tool scenario, exact config placeholders, expected outputs, cleanup; user executes and records evidence.
**Ordered contract integration:**
- [ ] Implement or verify: Prepare isolated real Evolution/Gemini/MCP public harmless tool scenario, exact config placeholders, expected outputs, cleanup.
- [ ] Apply and verify: user executes and records evidence.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** No stage 2 without user validation or explicit recorded blocker/approval. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

## Phase acceptance and manual verification
Orchestrator reviews each task and phase regression; reproduce observable result above using isolated fixtures, verify negative cases and schema constraints. Real providers only user-authorized. No phase accepted until all task checkboxes and evidence are valid. Rollback own changes only; migrations reverse dependency order in disposable DB. Record blockers in HISTORY.
