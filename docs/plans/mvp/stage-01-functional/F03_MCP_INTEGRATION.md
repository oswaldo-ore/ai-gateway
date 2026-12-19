# F03 — MCP_INTEGRATION
Stage 1 — controlled functional MVP
## Objective and observable result
Descubrimiento MCP seguro por proyecto. Initial state: previous phase F02 accepted. Prerequisite: F02-06. Scope is only the tasks below; later stages excluded. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS, docs/backend/architecture/NAMING_CONVENTIONS.md, DEPENDENCY_RULES.md, TESTING_STRATEGY.md and artifact Quick Contracts relevant to listed files. All new paths proposed; existing config paths verified. No code in planning PR.
## Tasks

### F03-01 — Contrato protección y transporte
- [ ] Accepted by orchestrator (PENDING)
**Executability: RESEARCH.** Compare native Mastra MCP transport hooks with official compatible transport options; no blanket private network allowance. Run existing real socket D05/D13 tests; record exact trusted protection declaration, endpoint authorization representation, pinning hook, peer and denial counters. Owner approves exact contract; update F03-02/03 and F05-03.
**Depends on:** F02-06. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `docs/plans/mvp/DECISIONS.md`
- `isolated fixture`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — MCP protocol metadata and native client transport; trusted protection contract. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Authorize exact project-scoped MCP origin and configured internal service alias; resolve DNS and validate all resolved addresses, pin approved destination for request, deny redirects and unrelated private/loopback/link-local targets; no blanket private CIDR allowance. Verify actual MCP transport supports pinning; stop if not.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** Verify locked MCP client transport, pagination, schema, auth headers and trusted public/protected declaration with server owner; unknown protected; no user execution yet.
**Ordered contract integration:**
- [ ] Implement or verify: Verify locked MCP client transport, pagination, schema, auth headers and trusted public/protected declaration with server owner.
- [ ] Apply and verify: unknown protected.
- [ ] Apply and verify: no user execution yet.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** D05 approval required; annotations alone not authorization. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Transport evidence (real isolated Compose socket, not mocked fetch):**
- [ ] Start authorized MCP fixture and unauthorized fixture with distinct aliases; capture actual peer address and request counters for initialize, paginated tools/list and tools/call using harmless fixture tool.
- [ ] Verify exact project/origin/port/path authorization, reject cross-project alias, userinfo, alternate IP encodings, loopback, link-local, metadata, IPv4-mapped IPv6 and mixed allowed/denied A/AAAA answers before connection.
- [ ] Change DNS answer between validation and connection; prove actual socket uses validated address, not second resolution; recreate authorized fixture with new IP and revalidate on next request; verify no requests reach denied fixture.
- [ ] Return 30x to denied origin and verify zero redirected requests; test reconnect/session requests and streaming transport with same controls; preserve TLS hostname verification for HTTPS.
- [ ] Record locked SDK transport hook/signature, actual peer evidence and failure counters; if pinning cannot be enforced, block D05, do not disable SSRF or substitute fake-only proof.
**Explicit gate:** D05 closure before F03-02/03 and F05-03.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F03-02 — Configurar conexión única
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** D05 must settle destination authorization persistence/config representation, exact DTO fields, credential replacement, route responses and revision invalidation. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
**Depends on:** F03-01. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/database/migrations/ — Ace-generated only: mcp_connections (see DATA_MODEL)`
- `apps/backend/src/modules/mcp/infrastructure/models/mcp_connection.model.ts`
- `apps/backend/src/modules/mcp/infrastructure/repositories/mcp_connection.repository.ts`
- `apps/backend/src/modules/mcp/application/actions/update_mcp_connection.action.ts`
- `apps/backend/src/modules/mcp/application/dtos/update_mcp_connection.dto.ts`
- `apps/backend/tests/unit/mcp/update_mcp_connection.action.spec.ts`
- `apps/backend/src/modules/mcp/application/actions/get_mcp_connection.action.ts`
- `apps/backend/src/modules/mcp/application/dtos/get_mcp_connection.dto.ts`
- `apps/backend/tests/unit/mcp/get_mcp_connection.action.spec.ts`
- `apps/backend/src/modules/mcp/application/actions/disable_mcp_connection.action.ts`
- `apps/backend/src/modules/mcp/application/dtos/disable_mcp_connection.dto.ts`
- `apps/backend/tests/unit/mcp/disable_mcp_connection.action.spec.ts`
- `apps/backend/app/controllers/mcp_connections.controller.ts`
- `apps/backend/app/transformers/mcp_connections.resource.ts`
- `apps/backend/start/routes.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — Lucid persistence and core encryption; MCP client configuration. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
**Technical contract:** GET/PUT/DELETE /api/v1/mcp/connection (project token), admin scoped counterpart /projects/:id/mcp/connection; endpoint, credential, enabled; encrypt, revision, SSRF.
**Ordered contract integration:**
- [ ] Implement or verify: GET/PUT/DELETE /api/v1/mcp/connection (project token), admin scoped counterpart /projects/:id/mcp/connection.
- [ ] Apply and verify: endpoint, credential, enabled.
- [ ] Apply and verify: encrypt, revision, SSRF.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. REPOSITORY: concrete Lucid methods, explicit mapping, trusted project scope, shared transaction; isolated PG constraint/rollback tests. CONTROLLER: authorize route, validate DTO, invoke one Action, serialize via listed Resource; Feature invalid/unauthorized/success. MODEL: native Lucid mapping of DATA_MODEL columns/relations; no use-case logic. RESOURCE: native transformer, explicit public fields, omit secrets.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** One connection/project; redacted response; disable invalidates pending. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F03-03 — Descubrimiento automático
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** D05 must settle native transport and pagination signatures, neutral tool DTO/schema types, caps and exact routes/errors. Orchestrator must amend this task with concrete typed contracts, exact affected paths and test inputs/results before implementation; no worker discretion.
**Depends on:** F03-02. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `apps/backend/src/modules/mcp/application/actions/discover_mcp_tools.action.ts`
- `apps/backend/src/modules/mcp/application/dtos/discover_mcp_tools.dto.ts`
- `apps/backend/tests/unit/mcp/discover_mcp_tools.action.spec.ts`
- `apps/backend/src/modules/mcp/application/actions/test_mcp_connection.action.ts`
- `apps/backend/src/modules/mcp/application/dtos/test_mcp_connection.dto.ts`
- `apps/backend/tests/unit/mcp/test_mcp_connection.action.spec.ts`
- `apps/backend/src/modules/mcp/infrastructure/adapters/mastra_mcp.adapter.ts`
- `apps/backend/src/modules/mcp/application/contracts/mcp_client.contract.ts`
- `apps/backend/app/controllers/mcp_connections.controller.ts`
- `apps/backend/app/transformers/mcp_connections.resource.ts`
- `apps/backend/start/routes.ts`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — Mastra MCP discovery and schema mapping; no manual catalog. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Discover on each new agent turn and immediately before confirmed execution; no cache in initial MVP.
- [ ] Map native name, description, input schema including required fields/types and trusted protection metadata; reject unknown protection as protected.
- [ ] Inspect initialize instructions support; if exposed natively, include as untrusted context, otherwise defer. No resources/prompts or manual catalog.
- [ ] Test discovery from independent Compose MCP fixture on shared network and authorized external HTTPS endpoint using fake transport; reject unauthorized internal alias and DNS change to unapproved destination.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract:** POST /mcp/connection/test, GET /mcp/tools; use verified Mastra API, paginate tools/list, map names/descriptions/schema/protection, cap response; no persisted catalog.
**Ordered contract integration:**
- [ ] Implement or verify: POST /mcp/connection/test, GET /mcp/tools.
- [ ] Apply and verify: use verified Mastra API, paginate tools/list, map names/descriptions/schema/protection, cap response.
- [ ] Apply and verify: no persisted catalog.
**Artifact contracts (normative Quick Contracts, docs/backend/architecture/artifacts):** ACTION: one execute(typed DTO), injected dependencies, neutral typed output, no HTTP/ORM; Unit success and rejection. DTO: approved Build.dto/from once at ingress, inferred normalized readonly fields; trusted identity separate; no SDK types. CONTRACT: neutral typed external boundary, abstract runtime DI token only if required; no duplicate interface. ADAPTER: map SDK calls/results/errors to existing neutral contract; no orchestration; fake SDK conformance tests. CONTROLLER: authorize route, validate DTO, invoke one Action, serialize via listed Resource; Feature invalid/unauthorized/success. RESOURCE: native transformer, explicit public fields, omit secrets.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Fixture tool list changes reflected; no tools/call; errors bounded and redacted. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

## Phase acceptance and manual verification
Orchestrator reviews each task and phase regression; reproduce observable result above using isolated fixtures, verify negative cases and schema constraints. Real providers only user-authorized. No phase accepted until all task checkboxes and evidence are valid. Rollback own changes only; migrations reverse dependency order in disposable DB. Record blockers in HISTORY.
