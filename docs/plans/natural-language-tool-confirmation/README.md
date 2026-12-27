# Natural-language tool confirmations

## Objective

Allow a WhatsApp user to approve or reject the single current pending Mastra tool proposal with an ordinary message, without having to quote the outbound confirmation message. Quoting the confirmation remains an optional way to identify it explicitly.

This closes a gap between the F05 confirmation contract and the current implementation: natural-language replies are classified, but approval currently requires the WhatsApp quoted-message identifier.

## Functional scope

- [ ] Accept clear natural-language affirmative and negative replies to the current pending proposal without requiring a quoted WhatsApp message.
- [ ] Keep quoting optional. When a reply includes a quote, require that quote to identify the exact current confirmation; never fall back to an unquoted match if the supplied quote is stale or mismatched.
- [ ] Bind an unquoted reply only to the current native Mastra pending proposal and its exact, successfully sent confirmation for the same trusted project, channel identity and conversation.
- [ ] Preserve the existing ten-minute expiry, proposal/operation fingerprint checks, endpoint and tool re-discovery, changed-intent cancellation, atomic dispatch receipt and no-replay guarantees.
- [ ] Ask a natural-language clarification for ambiguous replies without instructing the user to quote a message or use a command.
- [ ] Present the confirmation as a concise, understandable natural-language request; do not expose raw JSON or make slash commands mandatory.
- [ ] Keep `/confirmar` and `/cancelar` as optional compatibility shortcuts.

## Exclusions

- No new confirmation engine, workflow, table, migration, queue or dependency.
- No changes to OAuth/F07, MCP authorization, Mastra tool policy, read-only classification or tool execution semantics.
- No project-specific business rules or hard-coded tool-name mappings.
- No changes to channels other than the existing WhatsApp flow.
- No automatic execution based on an ambiguous reply, a missing/expired presentation, a stale quote or a changed proposal.
- No broad refactor of Messaging, MCP or AI modules.

## Current state and references

Audited on `main` at `033848389209b49f35cbfbb353ff1f99fa966960`.

- `apps/backend/src/modules/messaging/application/actions/process_message.action.ts`: classifies replies, but only resolves a confirmation binding when `replyToProviderMessageId` exists. Affirmative/rejection without a quote therefore fails as stale; ambiguous replies tell the user to quote the confirmation.
- `apps/backend/src/modules/messaging/application/actions/resolve_confirmation_binding.action.ts`: currently looks up a SENT confirmation by provider message ID before rebuilding and fingerprinting the current proposal.
- `apps/backend/src/modules/messaging/infrastructure/repositories/message.repository.ts`: persists confirmation fingerprint in the outbound `dedup_key` and presentation time on the SENT message. This is sufficient to locate a sent confirmation by its exact fingerprint without adding storage.
- `apps/backend/src/modules/mcp/application/actions/request_tool_confirmation.action.ts`: currently emits raw JSON arguments and requires quoted `/confirmar` or `/cancelar`.
- `apps/backend/src/modules/messaging/application/helpers/confirmation_reply_classifier.helper.ts`: already recognizes a bounded Spanish affirmative/rejection vocabulary and separates ambiguous replies from changed intent.
- Existing tests: `tests/unit/messaging/resolve_confirmation_binding.action.spec.ts`, `tests/unit/messaging/confirmation_reply_classifier.helper.spec.ts`, `tests/unit/mcp/request_tool_confirmation.action.spec.ts`, and `tests/feature/messaging/tool_confirmation.spec.ts`.

The webhook and ingress DTO already make `replyToProviderMessageId` optional, so no new WhatsApp transport capability is required.

## Decisions and risks

- **Feature, not refactor:** the user-visible behavior is new; existing confirmation infrastructure is reused.
- **Unquoted binding:** first rebuild the current proposal from the trusted conversation scope and native Mastra pending call, then compute its operation fingerprint and locate the matching SENT confirmation by project, conversation and exact fingerprint. The existing fingerprint key and SENT timestamp remain authoritative.
- **Quoted binding:** if a quote is present, resolve that exact provider message and require its fingerprint to match the current proposal. A bad quote must fail closed.
- **Single pending proposal:** only the native pending proposal returned for the current trusted conversation can be approved or rejected. Do not select among unrelated or historical confirmations.
- **Security:** the inbound message's project, account, identity and conversation continue to come from the authenticated Evolution webhook and persisted scope, never from message text. A confirmation never authorizes a different proposal.
- **Expiry:** retain ten minutes from successful provider acceptance of the confirmation message, as currently implemented.
- **Presentation:** use only the existing proposal/tool metadata to create a bounded readable summary. Do not add another model call or infer project-specific business meaning. If a safe understandable summary cannot be produced, fail closed rather than presenting misleading consent text.

## Tasks

### NLC-01 — Natural-language confirmation without quoting

- [ ] Update confirmation presentation and binding so clear affirmative/rejection messages can act on the exact current pending proposal without quoting the outbound message; keep quoting and slash commands optional.
- **Dependencies:** none; branch starts from `main`.
- **Affected flow:** WhatsApp inbound webhook → trusted conversation scope → pending Mastra proposal → confirmation binding → approve/reject → existing receipt-protected dispatch.
- **Expected code areas:**
  - `apps/backend/src/modules/mcp/application/actions/request_tool_confirmation.action.ts`
  - `apps/backend/src/modules/messaging/application/actions/process_message.action.ts`
  - `apps/backend/src/modules/messaging/application/actions/resolve_confirmation_binding.action.ts`
  - `apps/backend/src/modules/messaging/application/helpers/confirmation_reply_classifier.helper.ts` only if the existing vocabulary needs a narrowly justified adjustment
  - `apps/backend/src/modules/messaging/infrastructure/repositories/message.repository.ts`
  - Existing Unit and Feature specs listed above.
- **Acceptance:**
  - A clear affirmative reply without a quote approves only the exact current, unexpired pending proposal.
  - A clear negative reply without a quote rejects only that proposal and does not execute it.
  - A quoted reply continues to work; a stale or mismatched supplied quote is rejected without fallback.
  - No pending proposal, no matching SENT presentation, expired presentation, changed fingerprint, wrong project/conversation/identity, or changed endpoint/tool cannot execute.
  - Ambiguous language requests clarification in natural language without requiring quoting or commands.
  - Changed intent retains the existing behavior: reject the old pending proposal before processing the new request.
  - Duplicate/concurrent replies cannot execute the same tool twice; existing receipt fencing and uncertain-outcome no-replay behavior remain intact.
  - Confirmation text is understandable and does not require raw JSON, quoting or slash commands.
- **Verification:** focused Unit tests for binding, classifier and presentation; existing Feature test for complete WhatsApp confirmation flow extended for unquoted approval/rejection and optional quote; relevant existing MCP receipt/idempotency regressions; backend typecheck, build and full Japa suite with isolated PostgreSQL and fake Evolution/MCP transports.
- **Execution:** not authorized. Planning approval does not authorize implementation.

## Verification and rollback

Use the existing test infrastructure and synthetic Evolution/MCP fixtures only. No live WhatsApp, MCP server or production database calls. No migration is expected. Review the final diff to ensure only the listed confirmation flow and its tests changed. Rollback consists of reverting the single feature commit; no data migration or operational cleanup is expected.

## Current status and resume

- Active task/phase: NLC-01 — pending owner approval.
- Authorized execution scope and mode: plan only; implementation not authorized.
- History: no implementation or test execution has occurred.
