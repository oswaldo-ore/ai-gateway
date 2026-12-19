# Planning review
Baseline main 6e45f013f33d61a6942722796d06b01b1249ec0a. Read all seven SKILL.md files, planning phase template/checklist, backend standards and artifact contracts, starter routes/auth/database/test config, existing migrations and lockfile. Static evidence only. Starter has public signup and native auth, SQLite config, no Gateway module implementation verified; frontend empty. Prior Gateway flow documents reviewed in conversation, latest delegated callback not fully traced.
| Severity | Finding / gate | Correction / verification |
|---|---|---|
| CRITICAL | Starter signup must not confer admin access | F01-01 disables public signup before administrative features |
| MEDIUM | Root AGENTS defers frontend | D09/F11-01 obtain architecture approval; no change to AGENTS in planning PR |
| MEDIUM | Native approval/queue/DTO/naming compatibility unverified | F00/F01/F04 gates; block dependent implementation |
| MEDIUM | Latest delegated callback contract not fully verified | F07-01 recover and approve exact contract |
| MEDIUM | Frontend exact files and later hardening depend on discovery | Reserve exact files before dispatch; no silent scope expansion |
Static plan review: 3 stages, 16 phases, 59 tasks, serial dependency chain, no duplicate IDs by construction, stage 1 protected tools blocked, schema and migration catalog linked, traceability by prior phase ranges. No runtime tests or independent worker review performed. Task-specific external API signatures remain gates rather than invented methods. Parallel execution is conservative serial default; orchestrator may authorize disjoint reservations after evidence. Verdict: proposed for user review, not runtime acceptance.

Revision: 59 existing tasks enriched with ordered substep checkboxes; task IDs and dependency chain retained. F04 owns basic native memory, F08 only measured optimization. Static review only; exact SDK signatures, native persistence/approval and asynchronous mechanism remain execution gates. No independent subagent or runtime verification. Exact file reservations for discovery-dependent tasks remain pre-dispatch obligations.

## Native capability review (planning only)
All 59 tasks now carry a responsibility-specific classification and D12 evidence gate. No NATIVE/OFFICIAL_PACKAGE claims until version-matched evidence exists. The matrix is generated from the task declarations below; no duplicate execution checkboxes. Architecture unchanged. Static review only; no runtime, official release documentation verification or independent worker review performed. Remaining risk: native compatibility and exact integration signatures are unresolved, so affected tasks remain blocked until their discovery gates are accepted.

| Task | Responsibility | Candidate capability | Decision | Justification |
|---|---|---|---|---|
| F00-01 | Runtime and lockfile inventory | runtime/lockfile; npm ci and package exports | RESEARCH | Version evidence pending |
| F00-02 | PostgreSQL y Lucid | Lucid 22.5.1 database config, migrations and pg driver; no pool wrapper | RESEARCH | Version evidence pending |
| F00-03 | Japa aislado | Japa 5.4.0 native suites and database isolation | RESEARCH | Version evidence pending |
| F00-04 | Compatibilidad naming y DI | core 7.7.2 DI/Ace, Lucid 22.5.1 model discovery, Tuyau 1.3.1 | RESEARCH | Version evidence pending |
| F00-05 | Minimal asynchronous mechanism selection | native/official durable jobs; exact package/version not selected | RESEARCH | Version evidence pending |
| F00-06 | Compatibilidad Mastra | Mastra Agent, Memory, MCPClient, PostgresStore, approval/resume | RESEARCH | Version evidence pending |
| F01-01 | Bootstrap administrador | starter admin auth; verify auth 10.1.1 guard and Ace bootstrap | REUSE | Existing component |
| F01-02 | DTO and search with the first consumer | Vine 4.4.0 compile/inference and Lucid pagination; retain approved DTO/Search contracts | RESEARCH | Version evidence pending |
| F01-03 | Project and configuration persistence | Lucid schema, constraints and transactions | RESEARCH | Version evidence pending |
| F01-04 | REST CRUD and configuration | native router, Vine, transformers, exception handler and concrete DI | RESEARCH | Version evidence pending |
| F01-05 | Integration token and CLI | auth token provider and Ace; project token semantics separate from admin identity | RESEARCH | Version evidence pending |
| F02-01 | Verify Evolution API contract | deployed server version, exact HTTP requests, webhook events and connected-account phone field | RESEARCH | Version evidence pending |
| F02-02 | Environment configuration and Evolution HTTP client | standard URL parsing, environment config, native HTTP client and controlled request errors | RESEARCH | Verify installed APIs and HTTP failure behavior; no DNS/reachability preflight |
| F02-03 | Project WhatsApp account provisioning | project-scoped provisioning via Evolution client; Lucid constraints; no provider engine | CUSTOM | Gateway invariant; native primitives |
| F02-04 | QR and connection status | QR lifecycle and webhook-driven state mapping from Evolution; no QR persistence or periodic polling | CUSTOM | Gateway invariant; native primitives |
| F02-05 | Connection identity and inbound webhook processing | trusted instance mapping, connected-account phone capture and durable message dedup | CUSTOM | Gateway invariant; native primitives |
| F02-06 | Text delivery and status events | text send and delivery mapping using Evolution and Lucid | CUSTOM | Gateway invariant; native primitives |
| F03-01 | Protection and transport contract | MCP protocol metadata and native client transport; trusted protection contract | RESEARCH | Version evidence pending |
| F03-02 | Configure the single connection | Lucid persistence and core encryption; MCP client configuration | RESEARCH | Version evidence pending |
| F03-03 | Automatic discovery | Mastra MCP discovery and schema mapping; no manual catalog | RESEARCH | Version evidence pending |
| F04-01 | Mastra and Gemini composition | Mastra Agent/Memory/pg storage and Gemini model integration | RESEARCH | Version evidence pending |
| F04-02 | Per-project agent | native dynamic instructions/tools and multi-step generation | RESEARCH | Version evidence pending |
| F04-03 | Native approval spike | native approval, suspend/resume and durable execution | RESEARCH | Version evidence pending |
| F05-01 | Process message and proposal | Gateway ingress and trusted context orchestration; native Mastra generation | CUSTOM | Gateway invariant; native primitives |
| F05-02 | Persist exact approval | native persisted approval state; minimal receipt only if proven insufficient | RESEARCH | Version evidence pending |
| F05-03 | Confirm and execute | exact approval and authorization enforcement; native resume and Lucid atomic claim | CUSTOM | Gateway invariant; native primitives |
| F05-04 | Respond and continue | native tool result continuation and memory; no workflow engine | RESEARCH | Version evidence pending |
| F06-01 | Vertical regression and tenant isolation | Japa vertical regression with fake providers | RESEARCH | Version evidence pending |
| F06-02 | Procedimiento E2E manual | existing manual E2E procedure; no new test framework | REUSE | Existing component |
| F07-01 | Recover latest callback contract | existing delegated callback contract and core auth/crypto facilities | RESEARCH | Version evidence pending |
| F07-02 | Issue challenge | single-use external challenge; native crypto and Lucid persistence | CUSTOM | Gateway invariant; native primitives |
| F07-03 | Consume callback and session | atomic callback receipt/session using Lucid and core encryption | CUSTOM | Gateway invariant; native primitives |
| F07-04 | Protected tool authorization | external session enforcement and trusted actor assertion; native Mastra resume | CUSTOM | Gateway invariant; native primitives |
| F08-01 | Evaluate advanced native memory | semantic recall, working memory, embeddings and advanced summaries until measured need | DEFERRED | Not needed now |
| F08-02 | Apply justified context optimization | optional native context optimization only after approval | DEFERRED | Not needed now |
| F09-01 | Validate selected native mechanism | selected durable job facility D02 | RESEARCH | Version evidence pending |
| F09-02 | Debounce and scheduling | native delayed jobs and versioned scheduling | RESEARCH | Version evidence pending |
| F09-03 | Lease and batch processing | ordered claims/fencing only if native guarantees insufficient; Lucid transactions | CUSTOM | Gateway invariant; native primitives |
| F10-01 | Verify media and Gemini support | Evolution media and Gemini supported audio APIs | RESEARCH | Version evidence pending |
| F10-02 | Retrieve and validate audio | trusted media retrieval and bounded validation via existing client | CUSTOM | Gateway invariant; native primitives |
| F10-03 | Integrate audio with agent | native Gemini/Mastra audio input; no transcription engine | RESEARCH | Version evidence pending |
| F11-01 | Framework and browser auth gate | frontend framework, Tuyau and browser session/CSRF compatibility | RESEARCH | Version evidence pending |
| F11-02 | Frontend bootstrap and login | native browser auth and approved frontend router | RESEARCH | Version evidence pending |
| F11-03 | Projects and tokens screens | existing project REST contracts; no duplicate validation | REUSE | Existing component |
| F11-04 | Consumer-owned WhatsApp presentation | no Gateway screen; consumer projects own QR and connection UI | DEFERRED | No Gateway frontend implementation authorized |
| F11-05 | Agent, MCP and delegated auth screens | existing agent/MCP/auth REST contracts | REUSE | Existing component |
| F11-06 | Conversation and operation views | Lucid pagination and existing SearchRepository; reuse REST contracts | RESEARCH | Version evidence pending |
| F12-01 | Audit ingress and authorization | existing audit skill and ingress contracts | REUSE | Existing component |
| F12-02 | Harden network and credentials | native encryption and transport controls; custom SSRF only for gaps | RESEARCH | Version evidence pending |
| F12-03 | Harden limits and revalidation | official limiter compatibility; existing Gateway authorization | RESEARCH | Version evidence pending |
| F13-01 | Audit durable claims | existing audit and durable claim evidence | REUSE | Existing component |
| F13-02 | Correct confirmed races | confirmed race corrections using native Lucid atomic operations | CUSTOM | Gateway invariant; native primitives |
| F13-03 | Uncertain outcomes | uncertain outcome policy; remote reconciliation only if supported | CUSTOM | Gateway invariant; native primitives |
| F14-01 | Recover pending work | selected native scheduler/recovery APIs | RESEARCH | Version evidence pending |
| F14-02 | Structured logging and maintenance | core logger and native scheduling; Mastra observability only if needed | RESEARCH | Version evidence pending |
| F14-03 | Operational verification | existing operational commands and migration tooling | REUSE | Existing component |
| F15-01 | Architecture audit | existing audit/review skills | REUSE | Existing component |
| F15-02 | Regression and security acceptance | Japa regression; Mastra evals deferred unless justified | REUSE | Existing component |
| F15-03 | Manual E2E and release gate | manual acceptance procedure | REUSE | Existing component |

## Docker planning review
D13/R17 incorporated into 26 existing tasks; no new IDs, no additional phase or schema. Matrix supplement: F00-01/02/03 RESEARCH — official Docker Compose, Node and PostgreSQL images, native health and networking; exact version/build proof pending. F00-05/F09-02 RESEARCH — conditional worker only. F03-01 CUSTOM — project destination authorization, native transport pinning must be verified. F06-01/02 REUSE — existing Japa/manual acceptance extended to Compose. F11-02 RESEARCH — frontend container only after architecture approval. Static plan review only; no Docker engine/build/runtime tests, version-matched official documentation validation or independent worker review. F00 must resolve workspace build layout, CLI path, image tags and health contract; F03 must prove MCP SSRF-safe transport. No architecture changes.

## Documentary audit corrections
59 task sections reviewed mechanically for malformed technical-contract headings, repeated generic checkboxes and listed artifact Quick Contract obligations. D02/D05/D06/D13 explicit closure and dependencies added; F03 real socket SSRF evidence; persistence ownership clarified. Static review only: some task contract clauses remain terse and exact typed signatures/feature paths require pre-dispatch reservation and evidence; no claim of complete runtime verification or independent review. No architecture, code, dependency, task ID or phase changes.

## Final executability pass
59 task sections classified: READY 3 (F06-02, F15-02, F15-03), RESEARCH 16, BLOCKED 40. Classification is conservative: remaining contract gaps explicitly block dispatch, not delegated to workers. Research sections define alternatives, evidence, acceptance and downstream updates. Corrected unauthorized pg install wording, circular D06 prerequisite in F04-01 and final regression scope R01–R17. No runtime evidence, no independent reviewer, no implementation. Exact external contracts and typed signatures remain open where identified; do not treat plan as fully executable.


## F02 cross-document audit (2026-12-19)
Reviewed the MVP phase specifications and cross-document references that mention Evolution, WhatsApp, QR, webhooks, channel providers, and F02 dependencies. Findings corrected in this documentation branch: (1) F02-02 URL policy now validates absolute HTTP/HTTPS URL syntax and hostname, without HTTPS-only enforcement or DNS/IP/reachability preflight; (2) F11-04 no longer plans Gateway QR/account UI, because consumer projects own that presentation; (3) F06-01 no longer assumes a signed Evolution webhook; (4) F12 separates MCP destination controls from the operator-configured Evolution URL; (5) PLAN_REVIEW and TRACEABILITY now match the current phase responsibilities; (6) F02-01 links to the extracted HTTP request reference correctly. Static documentation review only; no runtime/API validation, code, migrations, dependencies, or tests. F02-01 must still verify the deployed Evolution version, actual webhook authentication support, and connected-account phone field.
