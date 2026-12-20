---
name: review
description: Independently determine whether a bounded code change is correct, maintainable, architecturally compliant and adequately verified.
---

# Review

## Purpose

Determine whether the requested implementation is correct and fits AI Gateway's approved architecture. Review the code and the affected behavior, not merely whether tests pass or files look familiar.

Review is an independent, read-only quality gate. It identifies defects and evidence; it does not implement fixes, rewrite standards, or expand into a repository-wide audit.

## Operating rules

1. Read `AGENTS.md`, the task acceptance criteria, the applicable plan/contract and the relevant architecture guidance before reviewing.
2. Establish the exact review base and scope. For a branch review, use the merge-base diff plus working-tree status. Preserve unrelated work in progress.
3. Consult the normative artifact document for every changed artifact. The documents under `docs/backend/architecture/artifacts/` are the source of truth for artifact-specific rules. Consult relevant shared architecture documents (for example dependency, database, DI and testing guidance) where the change requires them.
4. Do not copy artifact rules into this skill or invent substitute rules. If the applicable standard cannot be found or is contradictory, report that limitation instead of guessing.
5. Review is read-only: do not edit code, tests, plans, standards or the checklist. Do not commit or merge.
6. Scale checks to the changed behavior and risk. Reuse current, trustworthy evidence; repeat a check only when it is missing, stale, invalidated by the change or insufficient to establish correctness.

## Bounded review depth

Review exactly these three levels by default:

- **Level 1 — Changed artifacts:** inspect the changed implementation and its directly associated tests/configuration. Compare each artifact with its own normative standard.
- **Level 2 — Direct dependencies and consumers:** inspect the direct callers, callees and producers/consumers whose contracts are touched. Verify input/output compatibility and that responsibility remains in the correct layer.
- **Level 3 — Affected functional flow:** trace the relevant use case from its entry point through the changed boundary to its observable result or side effect. Check the important success and failure path.

Stop when the affected behavior and its contract are established. Do not recursively inspect every transitive dependency, adjacent module or unrelated flow. Do not perform a full-module or repository-wide audit for an ordinary change.

Expand beyond these levels only when concrete evidence indicates a security, tenant-isolation, data-integrity or production-blocking issue cannot be assessed otherwise. Expand narrowly, state why it is necessary, and identify the exact additional boundary being checked. Record unrelated observations without turning them into additional review scope.

## Review procedure

1. **Understand the change.** Read task intent, acceptance criteria, exclusions and relevant decisions. Identify what behavior is meant to change and what must remain unchanged.
2. **Inventory the diff.** Identify changed files and classify each by artifact type. Separate pre-existing defects and unrelated working-tree changes from introduced changes.
3. **Load the right standards.** For each changed artifact, read its matching specification under `docs/backend/architecture/artifacts/`. Read only the shared architecture documents relevant to the behavior. The artifact standard defines how the artifact must be built; this skill defines how to verify it.
4. **Check implementation correctness.** Follow actual control flow and data, not class names or comments alone. Check normal, alternate, invalid, failure and retry behavior where applicable. Look for hidden failures, unsafe assumptions, incorrect state transitions and unintended side effects.
5. **Check architecture and contracts.** Verify responsibility boundaries, dependency direction, DI, concrete input/output contracts, framework-native usage and reuse of existing project capabilities against the applicable standards. Follow the principal Action through its delegates to verify which layer owns use-case decisions; compare overlapping logic within the affected flow by behavior, regardless of names.
6. **Check the affected flow.** At Level 2, inspect direct contract boundaries. At Level 3, establish that the relevant end-to-end use case still behaves correctly. Do not continue exploring unrelated downstream systems.
7. **Check risk-specific concerns.** Evaluate security, project isolation, authorization, persistence, transaction/rollback, concurrency, idempotency, external transport, compatibility and performance only where the changed flow makes them relevant. For composed writes, verify the shared transaction and failure at later steps. Do not mechanically demand every category for every change.
8. **Evaluate tests and evidence.** Confirm tests assert meaningful behavior and regression conditions rather than implementation details. Distinguish static inspection, typecheck/build, automated test evidence and live integration evidence. Never claim runtime verification from static inspection.
9. **Report actionable findings.** Include only evidenced defects, material risks and verification gaps. Give exact locations, the violated requirement/standard, impact and a concrete correction. Do not report stylistic preferences as defects.
10. **Give a verdict.** Use the acceptance criteria and evidence, not the number of findings alone.

## What correctness means

A change is correct when it:
- implements the requested behavior and preserves stated exclusions;
- respects the relevant artifact and shared architecture standards;
- preserves compatible contracts for direct consumers;
- handles relevant alternate, failure and retry paths without hiding errors;
- preserves applicable security, project isolation and data-integrity guarantees;
- uses existing abstractions/framework capabilities appropriately without unnecessary complexity or duplication; and
- has adequate, trustworthy verification for its risk.

Do not assume that passing tests proves architectural correctness. Do not assume that a design preference is a defect when the standards permit the implementation.

## Findings and verdict

Use severity:
- **CRITICAL:** confirmed security, tenant-isolation, data-integrity or blocking functional defect.
- **MEDIUM:** confirmed meaningful functional, architectural, compatibility or reliability defect.
- **LOW:** minor, non-blocking defect or maintainability issue with a concrete standard or measurable consequence.
- **OBSERVATION:** useful improvement or uncertain concern without enough evidence to classify as a defect. Keep it separate from blocking findings.

Each finding must include:
- severity and concise title;
- exact file and line/range;
- observed behavior and expected behavior;
- evidence and the applicable requirement or artifact-standard section;
- impact on the affected flow;
- specific correction and, where relevant, regression scenario.

Clearly label unverified assumptions and missing runtime evidence. Do not present a possible risk as a confirmed defect.

Verdicts:
- **APPROVED:** no blocking findings; scope and required verification are satisfied.
- **CHANGES_REQUIRED:** one or more confirmed defects require correction.
- **BLOCKED:** material acceptance evidence or required access is unavailable.

Return concise findings by default. Use `templates/REVIEW.md` only when a saved report is requested or explicitly required; otherwise do not create a report file. If saving is authorized, use `docs/plans/<plan-name>/reviews/<review-name>.md` or `docs/reviews/<review-name>.md` and link it from the task.

## Document-only reviews

For a documentation-only change, inspect the changed Markdown, relevant normative contracts and links. Do not run code tests or modify runtime code.

## Test and tool discipline

Run only checks that are safe, authorized and necessary to close a material evidence gap. Prefer the smallest relevant test/typecheck/build command. Follow `docs/backend/architecture/TESTING_STRATEGY.md` for test boundaries and environment rules. Do not create/recreate Docker resources, use a developer database, call live providers or run destructive operations without explicit authorization.

## Checklist

Use [REVIEW_CHECKLIST.md](references/REVIEW_CHECKLIST.md) as the concise execution checklist. It supplements this procedure and points back to normative artifact documents; it does not duplicate their detailed rules.
