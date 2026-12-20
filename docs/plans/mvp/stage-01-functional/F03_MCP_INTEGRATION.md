# F03 — MCP_ENDPOINT
Stage 1 — project configuration and MCP discovery

## Objective and observable result

F03-01 stores an optional MCP endpoint directly on Project and exposes it in the existing Projects modals. F03-02 uses that endpoint for runtime initialization and tool discovery without adding an administrative module or persistence for MCP.

The administrator manages Project and ProjectConfig together from the single Projects view:
- Create project in one modal with the required project and configuration fields.
- Edit project metadata, ProjectConfig and the optional MCP endpoint in one modal.
- MCP endpoint is a plain optional URL field. It is saved with the project; this task does not connect to it, test it, discover tools or execute tools.
- Project list and detail remain within Projects. There is no Agent Configuration module.

Initial state: F01 Projects dashboard available. F03-01 is independent of F02 delivery and messaging. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS, backend architecture and relevant artifact Quick Contracts.

## F03-01 — Add optional MCP endpoint to Project

- [x] Accepted by orchestrator — verified on isolated PostgreSQL and in Chrome; see [execution history](../HISTORY.md).

**Executability: READY after checking current Project/ProjectConfig contracts and applied migration history.** Do not modify an already-applied F01 migration. Add one Ace-generated additive migration to `projects`.

**Depends on:** F01-03 and F01-04. **Worker:** medium. **Allowed scope / artifacts:**
- Ace-generated additive migration to add nullable `mcp_endpoint` to `projects`
- `apps/backend/src/modules/projects/infrastructure/models/project.model.ts`
- Native generated Lucid schema and URL validation in the existing Project input DTOs
- existing Project Action/DTO/repository artifacts only where required to carry this field through create/read/update
- existing Projects admin controller, web routes and Inertia Projects pages/modals; reuse existing credential controls and receipt from within Projects
- the directly relevant existing Unit/Feature test files; reserve exact paths after auditing current coverage

**Data contract:**
- `projects.mcp_endpoint`: nullable text/varchar URL field; null means no MCP endpoint configured.
- The field belongs to Project, not ProjectConfig. Do not create `mcp_connections` or a separate MCP persistence model.
- Keep the field optional during project creation and editing. Use native Vine URL validation for absolute HTTP or HTTPS URLs with a hostname, regardless of environment. Reject malformed URLs, embedded username/password and fragments. Preserve valid paths and query strings. Skip URL validation for `null`; a blank value also clears the endpoint. No network request or DNS resolution during validation.
- Do not persist credentials, enabled flags, tool catalogs, connection revisions or OAuth state in this task.

**UI contract — Projects only:**
- Keep one Projects navigation entry and one Projects view.
- Project creation opens a modal containing all required Project and ProjectConfig fields already defined by F01-03: project name, agent name, system prompt and model. Include optional MCP endpoint in the same modal.
- Project editing opens a modal containing editable Project metadata, agent name, system prompt, model and MCP endpoint. Project and ProjectConfig are loaded/saved as one user-facing form and remain separate persistence records as already designed.
- Do not add separate Agent Configuration, MCP, Integration Tokens or Dashboard navigation modules. Do not create standalone detail/configuration screens for this task.
- Preserve existing project token issuance/security behavior from F01-05; never show token hashes or re-display plaintext secrets.

**Ordered implementation steps:**
- [x] Audit current Project/ProjectConfig Actions, DTOs, repositories, web controller, modal/page and applied migrations. Reuse compliant artifacts; do not duplicate use cases.
- [x] Add the nullable `projects.mcp_endpoint` column using a new Ace-generated additive migration.
- [x] Carry the optional field through the existing Project create/read/update path; keep ProjectConfig fields and validation intact.
- [x] Add the MCP endpoint input to the existing create and edit modals. Do not add a separate page, module, navigation item or MCP-specific controller.
- [x] Validate absolute HTTP and HTTPS URL syntax using Vine without making a network request.
- [x] Verify null/empty value, valid HTTP and HTTPS, malformed URL, embedded credentials, fragments, and tenant isolation through focused tests.

**Excluded:** MCP transport/client, connectivity test, tool discovery, tool execution, OAuth, credentials, connection lifecycle, approvals, custom SSRF/network subsystem, new MCP module, new MCP table and separate MCP UI. These belong to a separately planned future MCP integration task after this field is in place.

**Acceptance:** one optional `mcp_endpoint` field exists on Project; Project and ProjectConfig are managed in one Projects create/edit modal; no MCP module or table exists; no separate Agent Configuration/MCP/Integration Tokens navigation entry is added; no network connection is attempted; existing F01 token behavior remains unchanged.

## F03-02 — MCP transport and automatic discovery (separate subtask; not part of the Project UI)

- [x] Accepted by orchestrator — verified with the native client against an isolated MCP HTTP server and PostgreSQL; see [execution history](../HISTORY.md).

**Execution:** Owner authorized F03-02 only. Native transport compatibility and safety must be verified before implementation. No MCP dashboard module, table, model, settings screen or navigation entry.

**Depends on:** F03-01 and D13 base. Verify exact native SDK evidence before implementation; this task is a prerequisite for F04. **Allowed scope:** existing agent/orchestration integration and the smallest required MCP client adapter/actions; exact paths must be audited and reserved before dispatch.

**Integration boundary:** F04/F05 do not yet have a turn handler. Deliver a typed internal Action in Projects, scoped to the authenticated project. No discovery HTTP route is needed. Use Mastra `MCPClient.listToolDefinitionsWithErrors()` with the legacy initialization handshake; its installed MCP SDK follows tool cursors. The supported fetch hook retains the native exact-host constraint and denies redirects before sending a second request. Runtime permits HTTP on loopback in development only; remote HTTPS destinations receive basic address checks without custom DNS pinning.

**Contract:**
- Resolve the endpoint from the authenticated Project record; never accept an MCP URL from the project REST request or an untrusted caller.
- Verify the exact locked Mastra/MCP client API and native HTTP transport safety, timeout and redirect behavior before making outbound calls. Retain native SSRF protections; do not add custom DNS pinning, proxy, custom IP routing or per-project allowlists without separate approval.
- Connect and perform `initialize` + paginated `tools/list`; map tool name, description, input schema and optional standard annotations; the configured endpoint's tools/list is the public tool surface in F05.
- Expose fresh discovery as an internal use case. F04/F05 call it for each new agent turn and immediately before either direct or confirmed execution; their turn/confirmation flows do not exist yet. Do not persist a tool catalog.
- Return the identity of the exact configured endpoint with the catalog so F05 can bind future proposals to it. Discover in a fresh connection and close it after each call; pending proposal invalidation is verified when F05 implements the consumer.
- No MCP UI or separate endpoint management. No `tools/call`, OAuth, user sessions or approvals in this subtask; those remain F05/F07.

**Acceptance:** native transport behavior is evidenced against an isolated fixture; discovery and pagination work; schema/annotation mapping is correct; annotations do not grant authorization; endpoint changes produce a different binding and do not reuse a session; no tool catalog is persisted; no new MCP module/table/UI is introduced.

**Limits:** The client uses the legacy `initialize` handshake on Streamable HTTP. Basic outbound checks reject redirects and non-public remote addresses; DNS checks are separate from the connection lookup and do not guarantee protection against DNS rebinding. F05 public-tool trust is supplied by the authenticated Project configuration and its sole `mcp_endpoint`: all tools returned by that endpoint's `tools/list` are the project's public tool surface. The endpoint must not expose protected tools in F05. A tool not returned is unavailable. No per-tool allowlist or custom public annotation. Authorization outcomes expose only whether a Bearer challenge and resource metadata were advertised. F04/F05 still need to invoke the Action at their specified points.

## Phase acceptance

Orchestrator reviews the single task and relevant project regression using isolated fixtures. No live MCP endpoint calls without explicit owner authorization. Record exact commands, versions, results and limitations in HISTORY.

## F05 prerequisite — owner-approved contract; implementation/verification pending
The authenticated Project administrator configures `projects.mcp_endpoint`; this exact configured endpoint is the trust boundary for the project's F05 public MCP surface. The endpoint is exclusively public for F05: the project server publishes only tools it intends Gateway to expose through standard `tools/list`. Every discovered tool from this endpoint is considered public for that project; tools not returned are unavailable. Protected tools must not be exposed on this endpoint and remain out of scope until F07. This is not a per-tool authorization registry, operator-maintained allowlist or custom annotation. The endpoint's configured provenance and native transport/SSRF safeguards remain mandatory; no caller-supplied endpoint.

Preserve optional standard annotations as transient discovery metadata. `readOnlyHint === true` permits skipping user confirmation; false or absent requires confirmation. The annotation never authorizes a tool or proves its implementation is read-only; the project owner is responsible for publishing truthful hints. Both direct and confirmed calls must re-discover and revalidate endpoint, tool identity, current schema and trusted actor, then use the same Gateway authorization/atomic receipt boundary. Uncertain effects are never replayed. No new table, per-tool allowlist, custom annotation or project-consumer architecture change.

- [x] **F03 annotation mapping accepted.** With locked `@mastra/mcp` 2.13.2, `MCPClient.listToolDefinitionsWithErrors()` returns `SerializableMCPToolDefinition` with optional `ToolAnnotations` (`dist/client/configuration.d.ts`, `dist/client/types.d.ts`; mapping in `dist/index.js`, `toSerializableDefinition`). The internal discovery DTO preserves the five standard fields (`title`, `readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`), including explicit `false` and omission. The isolated paginated discovery fixture verified that protection is unaffected. See [HISTORY](../HISTORY.md).
  - Allowed files: `apps/backend/src/modules/projects/application/dtos/discovered_mcp_tool.dto.ts`, `apps/backend/src/modules/projects/infrastructure/clients/mastra_mcp.client.ts`, `apps/backend/tests/fixtures/mcp_discovery_server.ts`, `apps/backend/tests/feature/projects/project_mcp_discovery.spec.ts`.
- [x] **D05 configured public endpoint verified.** The authenticated Project configuration is the trust source for the sole `mcp_endpoint`; its `tools/list` result is the project's public tool surface in F05. The endpoint must expose no protected tools. The isolated discovery and proposal regressions verified project scope, endpoint binding and that an authorization challenge exposes no tools. See [HISTORY](../HISTORY.md). No additional schema, table or manual tool registry is authorized.
