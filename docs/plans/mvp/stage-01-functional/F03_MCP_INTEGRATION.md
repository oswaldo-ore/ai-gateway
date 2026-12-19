# F03 — MCP_INTEGRATION
Stage 1 — controlled functional MVP
## Objective and observable result
Descubrimiento MCP seguro por proyecto. Initial state: previous phase F02 accepted. Prerequisite: F02-06. Scope is only the tasks below; later stages excluded. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS, docs/backend/architecture/NAMING_CONVENTIONS.md, DEPENDENCY_RULES.md, TESTING_STRATEGY.md and artifact Quick Contracts relevant to listed files. All new paths proposed; existing config paths verified. No code in planning PR.
## Tasks

### F03-01 — Contrato protección y transporte
- [ ] Accepted by orchestrator (PENDING)
**Depends on:** F02-06. **Worker:** medium; serial until exact reservations approved (shared routes/migrations/config conflict). **Allowed scope / artifacts:**
- `docs/plans/mvp/DECISIONS.md`
- `isolated fixture`
**Minimum scope control:** Objective is the task title and observable acceptance below. Reuse existing native framework/package facilities and listed artifacts only; no additional abstraction, table, contract or future-phase behavior without approved evidence. If a native API or contract is unresolved, perform discovery only and stop before implementation. Orchestrator resolves decisions, not worker.
**Native capability / controlled coupling:** RESEARCH — MCP protocol metadata and native client transport; trusted protection contract. See D12 in [DECISIONS](../DECISIONS.md) for locked versions, official reference entry points and evidence rules. Classification is a planning decision, not proof of installed API support. Before dispatch, orchestrator records exact package/version, version-matched official source/signature, minimal config, integration files, limitations and applicable Unit/Feature proof; unresolved evidence blocks implementation. Keep SDK types in authorized infrastructure, HTTP in Presentation, typed neutral Application contracts and approved DI/Vine/concrete repository exceptions. No extra wrapper or contract merely for portability. Custom work limited to listed Gateway invariants and proven native gaps; no architecture exception without owner approval.
**Ordered implementation steps (substeps, not independent task acceptance):**
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] Verify locked MCP client transport, pagination, schema, auth headers and trusted public/protected declaration with server owner
- [ ] unknown protected
- [ ] no user execution yet.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
- [ ] Authorize exact project-scoped MCP origin and configured internal service alias; resolve DNS and validate all resolved addresses, pin approved destination for request, deny redirects and unrelated private/loopback/link-local targets; no blanket private CIDR allowance. Verify actual MCP transport supports pinning; stop if not.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract: Verify locked MCP client transport, pagination, schema, auth headers and trusted public/protected declaration with server owner; unknown protected; no user execution yet.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** D05 approval required; annotations alone not authorization. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F03-02 — Configurar conexión única
- [ ] Accepted by orchestrator (PENDING)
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
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] GET/PUT/DELETE /api/v1/mcp/connection (project token), admin scoped counterpart /projects/:id/mcp/connection
- [ ] endpoint, credential, enabled
- [ ] encrypt, revision, SSRF.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
**Technical contract:** GET/PUT/DELETE /api/v1/mcp/connection (project token), admin scoped counterpart /projects/:id/mcp/connection; endpoint, credential, enabled; encrypt, revision, SSRF.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** One connection/project; redacted response; disable invalidates pending. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

### F03-03 — Descubrimiento automático
- [ ] Accepted by orchestrator (PENDING)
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
- [ ] Inspect only listed artifacts and their Quick Contracts; verify existing native APIs and reserve exact files before writing.
- [ ] POST /mcp/connection/test, GET /mcp/tools
- [ ] use verified Mastra API, paginate tools/list, map names/descriptions/schema/protection, cap response
- [ ] no persisted catalog.
- [ ] Discover on each new agent turn and immediately before confirmed execution; no cache in initial MVP.
- [ ] Map native name, description, input schema including required fields/types and trusted protection metadata; reject unknown protection as protected.
- [ ] Inspect initialize instructions support; if exposed natively, include as untrusted context, otherwise defer. No resources/prompts or manual catalog.
- [ ] Run task-specific acceptance checks below; report actual diff, commands, exit codes and blockers to orchestrator.
- [ ] Test discovery from independent Compose MCP fixture on shared network and authorized external HTTPS endpoint using fake transport; reject unauthorized internal alias and DNS change to unapproved destination.
**Docker acceptance:** D13 applies; record exact Compose commands, exit codes, persistence/network evidence and limitations in existing task checkpoint. Use isolated fixtures; no live external calls without user authorization.
**Technical contract: POST /mcp/connection/test, GET /mcp/tools; use verified Mastra API, paginate tools/list, map names/descriptions/schema/protection, cap response; no persisted catalog.
**Excluded:** unrelated files, later phases, live automated calls, speculative abstractions. For newly required neutral DTOs, public-api exports and feature specs, reserve exact paths before dispatch; no silent expansion.
**Tests and acceptance:** Fixture tool list changes reflected; no tools/call; errors bounded and redacted. Each listed Action: dedicated Unit happy path and relevant rejection/failure; Feature exercises actual wiring and persistence with synthetic fixtures and fake external transports. Run applicable backend npm run typecheck, npm run build, npm test; migration tasks also isolated Ace status/run/rollback/reapply. Discovery-only tasks record inspected versions, signatures and reproducible spike evidence instead of inventing tests.
**Blockers:** missing dependency, incompatible native API, unsafe destination, unresolved decision or required file outside reservation; stop and escalate after three attempts. **Checkpoint:** pending; record files, commands/exit/counts, review and next task in HISTORY; no duplicate checklist.

## Phase acceptance and manual verification
Orchestrator reviews each task and phase regression; reproduce observable result above using isolated fixtures, verify negative cases and schema constraints. Real providers only user-authorized. No phase accepted until all task checkboxes and evidence are valid. Rollback own changes only; migrations reverse dependency order in disposable DB. Record blockers in HISTORY.
