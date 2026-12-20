# F07 — DELEGATED_AUTH
Stage 2

## Objective and observable result
Protected MCP tools are available only after the relevant end user has completed delegated authorization and the MCP resource server has validated the access token. Gateway supports the MCP authorization standard for user-delegated access; it does not implement a proprietary login protocol or a general-purpose collection of authentication adapters. Public MCP resources remain usable without user OAuth when the server declares them public. Unknown protection remains protected (D05).

Two authentication directions are independent and must never be conflated:
1. Project → Gateway: the project integration Bearer token issued in F01-05 authenticates the calling project to Gateway REST. It is not an end-user credential and is not sent to an MCP resource server.
2. Gateway → MCP: OAuth 2.1 Authorization Code with PKCE authorizes Gateway to access a user's protected MCP resources. The external project retains its own user login and permission model and acts as the authorization server where applicable.

OAuth is required only for protected MCP resources that support the MCP authorization specification. Public MCP needs no user login. No Refresh Token is requested, stored, or implemented in this MVP; when the Access Token expires or is revoked, Gateway initiates authorization again. No custom API-key/Bearer authentication adapter is in scope. Server-level credentials, if independently required to establish transport, are a separate concern and must not be confused with delegated user authorization; do not add a mechanism without owner approval.

Initial state: previous phase accepted; prerequisite F06-02. Scope only listed tasks; no future channels or external business logic. See [requirements](../REQUIREMENTS.md), [flow](../FUNCTIONAL_FLOW.md), [data/migrations](../DATA_MODEL.md), [decisions](../DECISIONS.md). Read root/backend AGENTS and applicable architecture NAMING_CONVENTIONS, DEPENDENCY_RULES, TESTING_STRATEGY and artifact Quick Contracts. Proposed paths subject to compatibility gates.

## Tasks

### F07-01 — Verify MCP OAuth compatibility and freeze contract
- [ ] Accepted by orchestrator (PENDING)
**Executability: RESEARCH.** Inspect exact installed versions and official version-matched documentation/source for MCP authorization, Mastra MCP client and relevant SDK APIs; inspect Laravel MCP and the chosen Laravel OAuth authorization-server capability for Dios Vivo. Verify discovery of Protected Resource Metadata and Authorization Server Metadata, Authorization Code + PKCE, redirect/callback handling, resource/audience binding, token validation, issuer/subject identity, scopes/audience, expiration and revocation behavior. Confirm whether the project can retain its existing login and permissions while issuing MCP-compatible authorization codes/tokens. Verify how OAuth is initiated from WhatsApp and resumed without treating login as tool approval. Record exact package versions, APIs, URLs, limitations, test evidence and minimum changes required in Gateway and Dios Vivo.
**No Refresh Token:** explicitly configure/request no refresh token and do not persist one. Expired/revoked Access Token requires a new authorization flow. Do not assume OAuth refresh support is mandatory for MCP.
**No extra auth adapters:** do not implement API-key or custom Bearer adapters for MCP in this scope. Public MCP remains unauthenticated; protected MCP uses MCP OAuth. If a target MCP supports neither required mode, record it unsupported rather than inventing a protocol.
**Depends on:** F06-02. **Worker:** medium; serial default due to shared resources; parallel only after explicit disjoint reservations. **Allowed scope / artifacts:**
- `docs/plans/mvp/DECISIONS.md`
- `docs/plans/mvp/DATA_MODEL.md`
- `docs/plans/mvp/FUNCTIONAL_FLOW.md`
- Dios Vivo plan/contract documents only after inspecting the linked repository and reserving exact paths; no implementation in this task.
**Technical contract:** produce a version-backed, owner-reviewable OAuth/MCP contract and update F07-02–04 with concrete route, metadata, redirect, token, identity, persistence, errors and test contracts. Preserve separate F01 project integration token. Do not implement until all compatibility questions are resolved.
**Tests and acceptance:** reproducible isolated protocol spike or documented exact SDK behavior; no live third-party calls. Demonstrate PKCE/state validation, correct resource/audience binding, no token leakage, expired token behavior and no refresh token. Verify Dios Vivo can retain existing login and business authorization. Discovery task records evidence, not invented tests.
**Blockers:** incompatible SDK, missing authorization-server capability, required dependency or architecture change; stop and seek owner approval before expanding scope. **Checkpoint:** pending; record files, versions, source signatures, commands/results, decision and next action in HISTORY.

### F07-02 — Initiate delegated OAuth authorization
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** F07-01 must freeze the exact MCP OAuth metadata discovery, authorization endpoint, redirect URI, client registration strategy, resource indicator/audience, state and PKCE contract, URL delivery mechanism and persistence fields. Do not preserve the old proprietary challenge/link contract unless a proven MCP requirement needs a minimal transaction record.
**Depends on:** F07-01. **Worker:** medium; serial default due to shared resources. **Allowed scope / artifacts:** only exact paths reserved by the orchestrator after F07-01.
**Technical contract:** when a protected MCP operation needs user authorization, create a short-lived OAuth transaction with cryptographically random state and PKCE verifier/challenge; discover the authorization server using MCP metadata; construct the standards-compliant authorization URL bound to the intended MCP resource; deliver the browser-reachable URL through the existing channel. Never expose verifier, access token or credentials to prompts/logs. Preserve the pending user objective but do not approve or execute the tool.
**Tests and acceptance:** state is single-use, expires and is bound to project, channel identity, MCP resource and initiating transaction; PKCE uses S256; wrong sender/project/resource and replay are rejected; URL contains no secrets beyond protocol-required values. No custom login endpoint or password handling in Gateway.

### F07-03 — Complete OAuth callback and persist access session
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** F07-01 must define exact callback URI, state validation, authorization-code exchange, client authentication/registration, token response validation, issuer/subject extraction and persistence contract.
**Depends on:** F07-02. **Worker:** medium; serial default due to shared resources. **Allowed scope / artifacts:** only exact paths and migrations reserved by the orchestrator after F07-01; revise the proposed auth_challenges/auth_sessions schema in DATA_MODEL only from proven protocol needs.
**Technical contract:** handle the OAuth redirect callback; validate and consume state once; exchange the authorization code using the stored PKCE verifier; validate token response and resource/audience binding; persist only the encrypted Access Token and minimum issuer/subject/expiry/resource identity required. Do not request, store or implement Refresh Tokens. Do not issue or accept the former custom PAT/HMAC callback as a substitute for MCP OAuth. Do not create external business users or memberships. Exact duplicate callbacks must not create duplicate sessions; secrets never appear in responses/logs.
**Tests and acceptance:** invalid/missing/replayed state, wrong issuer/resource, invalid code, expired token and concurrent callback are rejected safely; exact retry behavior is specified; ciphertext is encrypted at rest and scoped to project + channel identity + MCP resource.

### F07-04 — Enforce delegated session for protected MCP tools
- [ ] Accepted by orchestrator (PENDING)
**Executability: BLOCKED.** F07-01 must settle the SDK transport hook for attaching the Access Token, protected-resource detection, tool protection declaration (D05), identity mapping and session lookup/revocation contract.
**Depends on:** F07-03. **Worker:** medium; serial default due to shared resources. **Allowed scope / artifacts:** only exact paths reserved by the orchestrator after F07-01.
**Technical contract:** public tools execute without user OAuth; protected tools require a valid Access Token for the exact MCP resource and trusted project/channel identity. Unknown protection remains blocked. The MCP server remains authoritative for user/business permissions. Attach the token only to the exact MCP resource identified by the Project's configured `mcp_endpoint`; never send project integration tokens to MCP. On expired/revoked/invalid Access Token, stop the call and initiate authorization again; no refresh attempt. Successful login only restores the pending objective: rediscover the tool, revalidate schema/arguments/session and require fresh explicit tool approval (R06); login never approves execution. Revoke/erase stored credentials when the session is revoked or replaced.
**Tests and acceptance:** public tool works without OAuth; protected tool is denied without a session; cross-project, cross-user, wrong-resource, expired and revoked credentials are denied; no token reaches prompts/logs or another MCP server; login alone never executes a tool; fresh approval is required after login.

## Phase acceptance and manual verification
Review every task's evidence and run applicable regression using isolated synthetic fixtures. User performs real E2E only when explicitly authorized. No phase acceptance without valid evidence and all task checkboxes. Roll back own changes only; migrations reverse dependency order in disposable DB. Record blockers and exact evidence in HISTORY.
