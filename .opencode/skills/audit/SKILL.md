---
name: audit
description: Audit a real application behavior by tracing the code that executes, its contracts, dependencies, risks and evidence before proposing changes.
---
# Audit

## Purpose and boundary
Audit a requested functionality through its real execution flow. Determine what the code actually does, whether it satisfies the expected behavior and where defects or risks exist. Do not audit files in isolation or infer behavior from names, comments or documentation alone.

Audit is read-only. Do not modify code, tests, plans or standards. Hand actionable findings to create-plan. Review is a separate change-quality gate; do not duplicate a bounded diff review.

## 1. Establish scope
- Read AGENTS.md if not loaded, the request, applicable plan/requirements and relevant architecture standards.
- Define the behavior being audited, actor, entry point, expected outcome, exclusions and environment.
- For a feature audit, scope starts with the requested behavior and its actual entry points.
- For a branch/change audit, start with the merge-base diff and working-tree status, then trace only the functional flows affected by those changes. Preserve unrelated work and pre-existing defects.
- A repository-wide or full architecture inventory is allowed only when explicitly requested. Do not turn a functional audit into one.
- If expected behavior is materially unclear, ask one focused question; otherwise record assumptions and continue.

## 2. Reconstruct the real flow
Follow code that is actually reachable from the entry point. Use symbol references, routes, dependency injection and call sites to prove each edge. Record file:line for important steps.

Trace, when applicable:
1. Entry point and actor: HTTP route/controller, message handler, CLI, job, event, schedule or tool.
2. Input: parsing, DTO/factory validation, normalization and rejected input.
3. Decisions: business/application rules, identity, authorization, tenant/project scope and state checks.
4. Orchestration: Actions/services and the actual calls they make.
5. Data access: repository/model queries, writes, transaction boundaries and constraints.
6. External effects: clients/adapters, provider calls, MCP/Mastra, queues, events, cache and outbound messages.
7. Observable outcome: response, persisted state, emitted event or user-visible result.
8. Alternate behavior: relevant success, rejection, failure, timeout, retry, duplicate and recovery paths.

Do not force every category into every audit. Mark it not applicable with a reason, or unknown when evidence is missing. Do not assume a class participates merely because its name looks relevant.

## 3. Check the flow
Compare actual behavior with the expected behavior and the applicable normative documents. Check only concerns relevant to the traced flow:
- Functional rules, state transitions and invariants.
- Input contracts, validation and data transformations between boundaries.
- Authorization, identity, project/tenant isolation and trust boundaries.
- Persistence consistency, transactions, rollback, concurrency and idempotency.
- External contract compatibility, timeouts, uncertain outcomes and retry safety.
- Side effects, ordering, duplicate dispatch and recovery.
- Error mapping, observability and user-visible outcomes.
- Architecture: each involved artifact's location, responsibility, dependency direction, public contracts and framework-native usage.
- Tests: whether the important behavior and regressions are asserted.

Read the normative artifact specification for each involved artifact; do not copy its rules into this skill. A correct-looking file does not prove the flow is correct, and a passing test does not prove architectural correctness.

## 4. Trace impact with a stopping rule
- Inspect the entry point, every reachable component on the relevant path, and direct callers/consumers of contracts, schemas or events whose behavior changes.
- Follow an indirect dependency only when code evidence shows it affects the audited outcome, shared state, security, integrity or recovery.
- Stop when the relevant behavior, data ownership, side effects and direct contract consequences are established.
- Record an unverified edge as unknown; do not explore unrelated modules to eliminate every unknown.
- Reuse verified flow maps and existing evidence. Re-check only edges changed, uncertain, stale or contradicted by new evidence.

## 5. Verify evidence
- Separate static code inspection, typecheck/build, automated tests and live integration evidence.
- Reuse valid test results. Run only safe, authorized checks needed to close a material evidence gap.
- Use isolated synthetic data and the environment defined by docs/backend/architecture/TESTING_STRATEGY.md.
- Never create/recreate Docker resources, use a developer database, call live providers or run destructive operations without explicit authorization.
- Record exact commands and outcomes. Static inspection is not runtime proof. A test name or test file is not evidence that a behavior is covered; inspect its assertions.

## 6. Findings
Classify each item as:
- **DEFECT:** observed behavior contradicts an expected requirement or normative rule.
- **RISK:** evidence shows a credible failure possibility, but the failure is not demonstrated.
- **UNKNOWN:** required evidence is unavailable or a relevant edge cannot be verified.

Severity:
- **CRITICAL:** security, tenant isolation, data integrity or core-flow failure with immediate/blocking impact.
- **MEDIUM:** meaningful functional, compatibility, reliability or architectural defect/risk.
- **LOW:** limited, non-blocking defect or risk with a concrete consequence.

Every finding needs a stable ID, type, severity, exact file:line, evidence, expected vs actual behavior, affected user/system outcome, root cause when proven, proposed correction and regression scenario. Do not report preferences as defects or present assumptions as facts.

## Deliverable
Use templates/AUDIT.md. Save a standalone audit to docs/audits/<audit-name>/AUDIT.md or a plan audit to docs/plans/<plan-name>/audits/<audit-name>.md. Link it from the active task; reuse an existing report instead of duplicating it. Include the audited entry point and concise flow summary, findings only, verification and limitations. No secrets.

## Token efficiency
- Read only files needed to establish the requested flow. Search symbols, routes and call sites before opening whole files.
- Read only applicable sections of normative documents and relevant test assertions.
- Reuse verified flow maps, test results and prior evidence; repeat checks only when stale, changed, invalidated or insufficient.
- Do not summarize compliant code, copy source code into reports or create intermediate investigation documents.
- Delegate only independent investigations when the saved work exceeds coordination cost.
- Keep findings concise and evidence-based; include enough detail to reproduce and correct each issue.
- Stop tracing when the affected behavior, direct contracts, side effects and relevant failure paths are established.
- Never reduce verification of security, data integrity or functional correctness merely to save tokens.

## Completion
The audit is complete when the requested flow is reconstructed from reachable code, relevant direct consumers and side effects are checked or explicitly marked unknown, findings have evidence, and verification limits are stated. Do not expand beyond the stopping rule. Only the orchestrator updates task acceptance.

## Full architecture audit (explicit request only)
When the user explicitly requests a full architecture/repository audit, inventory all tracked backend artifacts, not just diffs. Apply the normative architecture documents across the requested scope and report coverage counts. Do not use this mode for an ordinary functionality or branch audit.
