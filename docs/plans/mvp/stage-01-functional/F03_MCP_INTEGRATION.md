# F03 — MCP_INTEGRATION
Stage 1 — controlled functional MVP

## Objective and observable result

Una conexión MCP por proyecto, configurada por un administrador desde el dashboard de AI Gateway. Gateway valida el endpoint, permite probar la conectividad y descubre automáticamente las herramientas disponibles. El proyecto consumidor nunca envía ni administra la URL MCP en sus peticiones REST: se autentica con su `PROJECT_TOKEN` y Gateway resuelve internamente la conexión registrada para ese proyecto.

F03 termina en conexión y descubrimiento. No implementa OAuth, sesiones de usuario MCP, ejecución de herramientas ni aprobaciones; esas responsabilidades permanecen en F07 y F05, respectivamente.

Initial state: previous phase F02 accepted; prerequisite F02-06. Scope is only the tasks below. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS, backend architecture and the relevant artifact Quick Contracts. No code in planning PR.

## Shared functional contract

- One `mcp_connections` record per project.
- The administrator manages the endpoint from the existing project detail page in the authenticated Inertia dashboard. Do not add a separate MCP dashboard or navigation entry.
- Project REST requests authenticate with `PROJECT_TOKEN`; the project ID comes only from the authenticated principal. The request does not contain an MCP endpoint or select another project's connection.
- `McpEndpoint` validates an absolute HTTP(S) URL, requires a hostname, rejects embedded userinfo and fragments, permits HTTP only in an explicitly local environment, and requires HTTPS otherwise. The environment policy is passed into the Value Object; it does not read process environment, resolve DNS or perform network I/O. Keep valid MCP paths and query strings.
- No transport credential or custom API-key/Bearer adapter is introduced in F03. User-delegated MCP OAuth belongs to F07.
- The dashboard's explicit connection test attempts a real MCP connection. On failure, show a bounded message such as: "No pudimos conectar con el servidor MCP. Inténtalo de nuevo más tarde." Do not expose internal IPs, DNS details, credentials or raw transport errors in the dashboard.
- A connection endpoint change increments `revision`; disabling it also increments `revision`. F05 uses the revision to invalidate pending approvals. F07 may reuse an OAuth session only for its exact MCP resource; a changed endpoint must not reuse a session for the previous resource.
- No persisted tool catalog. Discovery is refreshed for each new agent turn and immediately before a confirmed execution, as defined by D11.
- Use native MCP/HTTP transport facilities and their ordinary safety controls. Keep basic SSRF protection; do not build custom DNS pinning, a proxy, a per-project network allowlist or a custom transport solely for this phase. Do not disable native safety controls to make a connection work. If the locked transport exposes a material unsafe redirect or destination behavior that cannot be safely configured, stop and report the limitation rather than inventing a network subsystem.

## Tasks

### F03-01 — Validate endpoint and verify MCP transport
- [ ] Accepted by orchestrator (PENDING)

**Executability: RESEARCH.** Verify the locked Mastra/MCP client and HTTP transport versions, their connection lifecycle, timeout/error behavior, redirect behavior and available native SSRF protections. Confirm the smallest supported configuration for connecting to an MCP endpoint and listing tools. Do not implement a custom transport or DNS pinning.

**Depends on:** F02-06 and D13 base. **Worker:** medium. **Allowed scope / artifacts:**
- `apps/backend/src/modules/mcp/domain/value_objects/mcp_endpoint.ts`
- `apps/backend/tests/unit/mcp/mcp_endpoint.spec.ts`
- `docs/plans/mvp/DECISIONS.md`
- isolated MCP fixture only when needed for reproducible transport evidence

**Ordered implementation steps:**
- [ ] Implement `McpEndpoint` as a framework-free Value Object: absolute URL, HTTP/HTTPS only, hostname required, no embedded username/password, no fragment; HTTP only in local development and HTTPS otherwise. Pass the environment policy explicitly; do not read process environment, resolve DNS or perform network I/O in the Value Object. Do not reject valid path/query components.
- [ ] Keep this Value Object narrowly scoped to endpoint validation; do not introduce a generic Value Object base class or framework.
- [ ] Verify the exact installed MCP client and transport API against version-matched official documentation/source. Record package version, signatures, minimal configuration and limitations in the existing decision/checkpoint documentation.
- [ ] Verify a real connection and `initialize` + `tools/list` against an isolated MCP fixture. Verify an unreachable endpoint produces a bounded failure and no tool execution.
- [ ] Retain native transport protections and verify the configured redirect behavior does not bypass endpoint safety. No custom DNS pinning, custom IP routing, proxy or project network allowlist.

**Acceptance:** valid local HTTP and remote HTTPS endpoints are accepted; HTTP in non-local environments and malformed/unsafe URL forms are rejected; a reachable fixture connects and lists tools; an unreachable fixture returns a safe connection error. No `tools/call`, OAuth, user session or tool approval is implemented.

**Blockers:** incompatible native API or a material SSRF/redirect weakness that cannot be addressed through supported native configuration. Stop and report; do not add dependencies or custom networking without owner approval.

### F03-02 — Configure one MCP connection per project from dashboard
- [ ] Accepted by orchestrator (PENDING)

**Executability: BLOCKED until F03-01 closes.** Confirm the exact existing project-detail web route/controller/page and reserve only the required files. This is authenticated dashboard administration, not project REST configuration.

**Depends on:** F03-01. **Worker:** medium; serial for shared model, migration and dashboard files. **Allowed scope / artifacts:**
- Ace-generated migration for `mcp_connections` (see DATA_MODEL)
- `apps/backend/src/modules/mcp/infrastructure/models/mcp_connection.model.ts`
- `apps/backend/src/modules/mcp/infrastructure/repositories/mcp_connection.repository.ts`
- `apps/backend/src/modules/mcp/application/actions/configure_mcp_connection.action.ts`
- `apps/backend/src/modules/mcp/application/dtos/configure_mcp_connection.dto.ts`
- `apps/backend/src/modules/mcp/application/actions/get_mcp_connection.action.ts`
- `apps/backend/src/modules/mcp/application/dtos/get_mcp_connection.dto.ts`
- `apps/backend/src/modules/mcp/application/actions/disable_mcp_connection.action.ts`
- `apps/backend/src/modules/mcp/application/dtos/disable_mcp_connection.dto.ts`
- `apps/backend/tests/unit/mcp/configure_mcp_connection.action.spec.ts`
- `apps/backend/tests/unit/mcp/get_mcp_connection.action.spec.ts`
- `apps/backend/tests/unit/mcp/disable_mcp_connection.action.spec.ts`
- `apps/backend/tests/feature/projects/admin_mcp_connection.spec.ts`
- existing `apps/backend/app/controllers/admin_projects.controller.ts` and `apps/backend/start/routes.ts`, only for the authenticated project-detail web flow
- existing `apps/backend/inertia/pages/admin/projects/show.tsx`

**Ordered implementation steps:**
- [ ] Create one connection per project with a unique `project_id`; persist endpoint, enabled state and revision only. Do not persist transport credentials or a tool catalog in F03.
- [ ] Add the MCP endpoint field and connection controls to the existing project detail page. Reuse the current authenticated web session, Inertia flow, project Actions and controller; do not create a separate MCP screen, admin CRUD REST API or project-facing endpoint-management routes.
- [ ] Allow the administrator to save/update the endpoint, explicitly test connectivity, enable and disable the connection. A failed connection test displays the safe message defined above; no raw exception or secret is returned.
- [ ] Increment revision on endpoint change and disable. Disabling prevents future MCP connection/discovery. Do not physically delete the connection as the normal disable operation.
- [ ] Keep project isolation derived from the selected project in the authenticated admin route. Never trust a project ID supplied by an unauthenticated or project-facing request to select another tenant.

**Technical contract:** Dashboard web flow only. No `GET/PUT/DELETE /api/v1/mcp/connection` project-token endpoints and no admin REST counterpart. Project-to-Gateway REST remains for project operations and message consumption, not MCP endpoint administration.

**Acceptance:** one connection per project; dashboard saves and reads the endpoint; invalid URL is rejected; successful test confirms connectivity; failed test shows a safe message; disable prevents use; endpoint changes/disable increment revision; another project cannot read or modify this connection. Credentials are never exposed.

### F03-03 — Discover MCP tools automatically
- [ ] Accepted by orchestrator (PENDING)

**Executability: BLOCKED until F03-01/02 close.** Verify the native Mastra MCP discovery API, pagination and neutral schema mapping before reserving any additional artifact. No manual catalog and no execution.

**Depends on:** F03-02. **Worker:** medium. **Allowed scope / artifacts:**
- `apps/backend/src/modules/mcp/application/actions/discover_mcp_tools.action.ts`
- `apps/backend/src/modules/mcp/application/dtos/discover_mcp_tools.dto.ts`
- `apps/backend/src/modules/mcp/application/actions/test_mcp_connection.action.ts`
- `apps/backend/src/modules/mcp/application/dtos/test_mcp_connection.dto.ts`
- `apps/backend/src/modules/mcp/infrastructure/adapters/mastra_mcp.adapter.ts`
- `apps/backend/tests/unit/mcp/discover_mcp_tools.action.spec.ts`
- `apps/backend/tests/unit/mcp/test_mcp_connection.action.spec.ts`
- `apps/backend/tests/feature/mcp/mcp_discovery.spec.ts`
- `apps/backend/src/modules/mcp/application/contracts/mcp_client.contract.ts` only if a real external substitution boundary requires it; do not duplicate native SDK contracts
- the existing project detail controller/page from F03-02 for the administrator's test-connection interaction

**Ordered implementation steps:**
- [ ] Use the verified native MCP client to initialize and list tools, following all `tools/list` pagination cursors.
- [ ] Map only the neutral fields required downstream: tool name, description, input schema (including required fields/types) and trusted protection classification.
- [ ] Unknown protection is protected. Remote annotations alone do not establish that a tool is public; apply the trusted declaration contract from D05.
- [ ] Refresh discovery on each new agent turn and immediately before confirmed execution. Do not persist a catalog or cache it across turns.
- [ ] The dashboard's test-connection action may perform connection + discovery and return a bounded success summary (for example, number of tools discovered). It must not execute a tool.
- [ ] Do not expose a project-facing `GET /mcp/tools` endpoint. F05 consumes discovery internally.

**Excluded:** `tools/call`, OAuth authorization/callback, Access Token storage, user sessions, tool approvals, resources/prompts, manual tool catalogs, future-phase behavior and custom transport infrastructure.

**Acceptance:** tools added/removed on the fixture are reflected by the next discovery; pagination is complete; schemas and trusted protection are mapped; unknown protection remains protected; connection/discovery errors are bounded and redacted; no `tools/call` is sent and no catalog is persisted.

## Phase acceptance and manual verification

Orchestrator reviews each task and phase regression using isolated fixtures. Real providers only with explicit user authorization. No phase accepted until task evidence and checkboxes are valid. Roll back own changes only; migrations reverse dependency order in a disposable database. Record exact commands, versions, results, limitations and next task in HISTORY; do not duplicate checklists.
