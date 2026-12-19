# F03 — MCP_ENDPOINT
Stage 1 — minimal project configuration

## Objective and observable result

Add one optional MCP endpoint field directly to the existing `projects` record and expose it in the existing Projects create/edit modals. F03 does not create an MCP module, table, model, repository, Action, DTO, dashboard page, navigation entry, connection-management screen or transport adapter.

The administrator manages Project and ProjectConfig together from the single Projects view:
- Create project in one modal with the required project and configuration fields.
- Edit project metadata, ProjectConfig and the optional MCP endpoint in one modal.
- MCP endpoint is a plain optional URL field. It is saved with the project; this task does not connect to it, test it, discover tools or execute tools.
- Project list and detail remain within Projects. There is no Agent Configuration module.

Initial state: F02-06 accepted; F01 Projects dashboard available. Scope is only the task below. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS, backend architecture and relevant artifact Quick Contracts. No code in planning PR.

## F03-01 — Add optional MCP endpoint to Project

- [ ] Accepted by orchestrator (PENDING)

**Executability: READY after checking current Project/ProjectConfig contracts and applied migration history.** Do not modify an already-applied F01 migration. Add one Ace-generated additive migration to `projects`.

**Depends on:** F01-03, F01-04 and F02-06. **Worker:** medium. **Allowed scope / artifacts:**
- Ace-generated additive migration to add nullable `mcp_endpoint` to `projects`
- `apps/backend/src/modules/projects/infrastructure/models/project.model.ts`
- existing Project Action/DTO/repository artifacts only where required to carry this field through create/read/update
- existing Projects admin controller, web routes and Inertia Projects pages/modals
- the directly relevant existing Unit/Feature test files; reserve exact paths after auditing current coverage

**Data contract:**
- `projects.mcp_endpoint`: nullable text/varchar URL field; null means no MCP endpoint configured.
- The field belongs to Project, not ProjectConfig. Do not create `mcp_connections` or a separate MCP persistence model.
- Keep the field optional during project creation and editing. Validate URL syntax only: absolute HTTP(S) URL with hostname; reject malformed URL, embedded username/password and fragment. Preserve valid path and query components. HTTP is permitted only in local development; remote environments require HTTPS. Pass environment policy explicitly to validation; no network request or DNS resolution during validation.
- Do not persist credentials, enabled flags, tool catalogs, connection revisions or OAuth state in this task.

**UI contract — Projects only:**
- Keep one Projects navigation entry and one Projects view.
- Project creation opens a modal containing all required Project and ProjectConfig fields already defined by F01-03: project name, agent name, system prompt and model. Include optional MCP endpoint in the same modal.
- Project editing opens a modal containing editable Project metadata, agent name, system prompt, model and MCP endpoint. Project and ProjectConfig are loaded/saved as one user-facing form and remain separate persistence records as already designed.
- Do not add separate Agent Configuration, MCP, Integration Tokens or Dashboard navigation modules. Do not create standalone detail/configuration screens for this task.
- Preserve existing project token issuance/security behavior from F01-05; never show token hashes or re-display plaintext secrets.

**Ordered implementation steps:**
- [ ] Audit current Project/ProjectConfig Actions, DTOs, repositories, web controller, modal/page and applied migrations. Reuse compliant artifacts; do not duplicate use cases.
- [ ] Add the nullable `projects.mcp_endpoint` column using a new Ace-generated additive migration.
- [ ] Carry the optional field through the existing Project create/read/update path; keep ProjectConfig fields and validation intact.
- [ ] Add the MCP endpoint input to the existing create and edit modals. Do not add a separate page, module, navigation item or MCP-specific controller.
- [ ] Validate URL syntax and environment-specific scheme without making a network request.
- [ ] Verify null/empty value, valid local HTTP, valid remote HTTPS, malformed URL, embedded credentials, fragments, and tenant isolation through the smallest applicable existing tests.

**Excluded:** MCP transport/client, connectivity test, tool discovery, tool execution, OAuth, credentials, connection lifecycle, approvals, custom SSRF/network subsystem, new MCP module, new MCP table and separate MCP UI. These belong to a separately planned future MCP integration task after this field is in place.

**Acceptance:** one optional `mcp_endpoint` field exists on Project; Project and ProjectConfig are managed in one Projects create/edit modal; no MCP module or table exists; no separate Agent Configuration/MCP/Integration Tokens navigation entry is added; no network connection is attempted; existing F01 token behavior remains unchanged.

## Deferred MCP integration (not authorized by F03-01)

A future task may connect to the configured endpoint, validate transport safety, discover tools and define OAuth/execution integration. It must reuse `projects.mcp_endpoint` as the sole configured resource and must not introduce a parallel `mcp_connections` table or standalone MCP administration module without explicit owner approval. This future task requires a separate reviewed scope and updated F04/F05/F07 dependencies before implementation.

## F03-02 — MCP transport and automatic discovery (separate subtask; not part of the Project UI)

- [ ] Accepted by orchestrator (PENDING; separate authorization required)

**Executability: DEFERRED.** This task is the remaining MCP runtime integration after F03-01 stores the endpoint. It must be reviewed and explicitly authorized separately before implementation. It does not add an MCP dashboard module, table, model, settings screen or navigation entry.

**Depends on:** F03-01 and D13 base. Verify exact native SDK evidence before implementation; this task is a prerequisite for F04. **Allowed scope:** existing agent/orchestration integration and the smallest required MCP client adapter/actions; exact paths must be audited and reserved before dispatch.

**Contract:**
- Resolve the endpoint from the authenticated Project record; never accept an MCP URL from the project REST request or an untrusted caller.
- Verify the exact locked Mastra/MCP client API and native HTTP transport safety, timeout and redirect behavior before making outbound calls. Retain native SSRF protections; do not add custom DNS pinning, proxy, custom IP routing or per-project allowlists without separate approval.
- Connect and perform `initialize` + paginated `tools/list`; map only tool name, description, input schema and trusted protection classification. Unknown protection remains protected.
- Refresh discovery for each new agent turn and immediately before confirmed execution. Do not persist a tool catalog.
- Bind pending proposals to the exact configured MCP endpoint (endpoint fingerprint) so changing the Project URL invalidates stale approvals and cannot reuse a session for a different resource.
- No MCP UI or separate endpoint management. No `tools/call`, OAuth, user sessions or approvals in this subtask; those remain F05/F07.

**Acceptance:** native transport behavior is evidenced against an isolated fixture; discovery and pagination work; schema/protection mapping is correct; unknown protection remains protected; endpoint changes invalidate stale proposals/sessions; no tool catalog is persisted; no new MCP module/table/UI is introduced.

## Phase acceptance

Orchestrator reviews the single task and relevant project regression using isolated fixtures. No live MCP endpoint calls without explicit owner authorization. Record exact commands, versions, results and limitations in HISTORY.
