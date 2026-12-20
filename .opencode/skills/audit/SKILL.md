---
name: audit
description: Investigate a requested functionality or audit the impact of a proposed change by comparing normative documentation with the real code and affected functional flows.
---
# Audit

## Purpose
One skill, two modes. Always use documentation and executable code together:
- **Functional investigation** — explain how a requested flow actually works and whether it matches its documentation.
- **Change-impact audit** — do the same investigation, then determine which other functional flows, contracts and behaviors a proposed change can affect.

Choose the mode from the request. If the user asks how something works, use Functional investigation. If the user proposes adding, changing, removing or refactoring behavior, use Change-impact audit. If intent is unclear and changes impact depth, ask one concise question.

Read-only: never modify code, tests, plans or standards. Do not create a plan. The review skill remains the separate check of a specific implementation diff.

## 1. Establish scope from documentation
- Read AGENTS.md if not loaded, then relevant feature/requirement documentation and normative architecture standards.
- Identify expected behavior, actors, entry points, constraints, states and acceptance rules from documentation.
- Treat normative documents as the expected contract; descriptive docs are context and may be stale.
- Record conflicts, missing requirements or unclear behavior as unknown; do not silently choose an interpretation.
- Define the requested flow and exclusions. Do not inventory the repository unless explicitly requested.

## 2. Verify against real code
Follow reachable code from the actual entry point; prove call edges using routes, symbol references, dependency injection and call sites. Record exact path:line references for the flow and findings.

Trace only applicable steps:
1. Trigger and actor: route/controller, message handler, CLI, job, event, schedule or tool.
2. Input parsing, DTO validation, normalization and rejection.
3. Decisions: application rules, identity, authorization, project/tenant scope and state transitions.
4. Actions/services and actual orchestration path.
5. Reads/writes, data ownership, constraints and transaction boundaries.
6. External calls and side effects: clients/adapters, providers, MCP/Mastra, queues, events, cache and outbound messages.
7. Observable result: response, persisted state or user-visible outcome.
8. Relevant failure, retry, duplicate, timeout and recovery behavior.

Compare documentation with code and classify each relevant rule as MATCH, MISMATCH or UNKNOWN. If code implements undocumented behavior, identify it. If documentation describes behavior not found in code, identify the gap. Never infer execution from class names or comments.

## 3. Mode A — Functional investigation
Goal: give a concise, verified explanation of the requested flow and its current state.
- Reconstruct the main flow from trigger to observable outcome.
- Identify components and contracts that actually participate, with path:line references.
- Include related flows only when they directly share state, contract or operation needed to explain this behavior.
- State whether implementation matches relevant documentation; report material defects, risks and unknowns.
- Do not perform broad downstream impact analysis or list every consumer. The user asked to understand the flow, not assess a proposed change.

## 4. Mode B — Change-impact audit
Goal: determine what a proposed change touches and which functional behaviors may break.
First complete the same documentation-to-code investigation as Mode A. Then:
- Identify exact code/data/contracts likely to change, based on the requested change.
- Find direct callers and consumers of affected Actions, methods, DTOs, events, schemas, persisted fields, configuration and shared state.
- Reconstruct every relevant functional flow that uses those elements, from its own trigger to its observable outcome. Do not stop at the shared Action or file.
- For each affected flow, explain the dependency and concrete impact: what behavior changes, fails, becomes stale, is interrupted or needs adaptation.
- Check relevant side effects, state transitions, transaction/rollback, concurrency, retries, idempotency and recovery.
- Classify impact as DIRECT, INDIRECT or NOT AFFECTED, with code evidence. Shared-file proximity alone is not impact.
- Identify contracts to preserve, likely files/components to change, relevant tests and regression scenarios. Do not prescribe a plan or implement the change.
- Follow indirect dependencies only while code proves a path to an affected behavior, shared state, security, integrity or recovery.

Examples of cross-flow impact to investigate when relevant: editing account configuration may affect reconnect, inbound message handling, outbound sending and active sessions; changing a shared authorization contract may affect every flow that consumes it. Verify actual consumers rather than assuming these examples exist.

## 5. Bound the investigation
- Read only applicable documentation sections, source files and test assertions. Search symbols/call sites before opening whole files.
- Follow actual execution and functional flows, not every file in a module.
- In Mode A, stop when the requested flow, its contract and observable result are established.
- In Mode B, stop when all proven affected functional flows, direct contract consumers, side effects and relevant failure paths are identified.
- Expand an indirect path only when evidence shows it can affect the requested outcome or proposed change.
- Mark an unverified edge UNKNOWN; do not explore unrelated modules to remove every unknown.
- Reuse valid prior maps and evidence; re-check only changed, stale, uncertain or invalidated parts.

## 6. Evidence and verification
- Distinguish static inspection, build/typecheck, automated tests and live integration evidence.
- Inspect test assertions; test names or files alone are not proof.
- Reuse valid results. Run only safe, authorized checks needed to close a material gap.
- Follow docs/backend/architecture/TESTING_STRATEGY.md and use isolated synthetic data.
- Never create/recreate Docker resources, use a developer database, call live providers or run destructive operations without explicit authorization.
- Record exact commands/results and limitations. Static inspection is not runtime proof.

## 7. Findings
Classify each finding:
- **DEFECT:** observed behavior contradicts a documented requirement or normative rule.
- **RISK:** code evidence shows a credible failure possibility, not demonstrated behavior.
- **UNKNOWN:** necessary evidence is unavailable or a relevant edge cannot be verified.

Severity: CRITICAL (immediate security, isolation, integrity or core-flow impact); MEDIUM (meaningful functional, compatibility, reliability or architectural impact); LOW (limited, non-blocking impact).

Each finding must include ID, type, severity, exact path:line, evidence, expected vs actual behavior, affected functional flow/user outcome, correction and regression scenario. Do not report preferences as defects or present assumptions as facts.

## Deliverable
Use templates/AUDIT.md. Save standalone results under docs/audits/<audit-name>/AUDIT.md or plan-scoped results under docs/plans/<plan-name>/audits/<audit-name>.md. Link an existing report rather than duplicating it. No secrets, code changes or plan creation.

- Mode A report: concise flow map with code references, documentation/code comparison, current status and material findings.
- Mode B report: Mode A context plus affected-flow matrix, impact classification, contracts/components to preserve or change, risks and regression tests.
- Do not summarize compliant files or include an exhaustive file inventory.

## Token efficiency
- Search symbols, routes and call sites before opening files; read only relevant source and normative documentation.
- Reuse verified flow maps, test results and evidence; do not repeat checks unless stale, changed, invalidated or insufficient.
- Do not copy source code, summarize compliant code or create intermediate investigation documents.
- Delegate only independent investigations when saved work exceeds coordination cost.
- Keep reports concise but retain code references needed for another developer or agent to act.
- Never reduce verification of functional correctness, security or data integrity to save tokens.

## Completion
Complete only when the selected mode's flow and documentation comparison are evidenced, relevant impact depth is covered, and limitations are explicit. Do not expand beyond the mode's stopping rule. Audit is read-only.

## Full architecture audit (explicit request only)
Only when explicitly requested, inventory the entire requested repository scope and apply all normative architecture documents. Do not use this mode for ordinary functional investigation or change-impact audit.