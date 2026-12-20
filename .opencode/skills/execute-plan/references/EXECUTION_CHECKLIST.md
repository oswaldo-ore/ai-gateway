# Execution checklist

Use during execute-plan. The orchestrator owns every acceptance and progress update. Follow the history location selected by the owning plan (inline or linked HISTORY.md).

## Before work
- [ ] Authorization, active plan, dependencies, branch and existing changes checked.
- [ ] Selected an unchecked executable task, not a functional-scope checkbox.
- [ ] Objective, exclusions and acceptance criteria are clear.
- [ ] Worker availability and task independence checked; no overlapping writes/resources.
- [ ] Delegation uses templates/TASK_ASSIGNMENT.md; direct work uses the same scope and acceptance criteria.
- [ ] File/resource reservations recorded in assignment context.

## For each task
- [ ] Exact task ID/title from plan reused; no execution-only ID or silent decomposition.
- [ ] Actual diff and changed files inspected.
- [ ] Acceptance criteria and exclusions verified.
- [ ] Applicable artifact standards and relevant shared rules checked.
- [ ] Direct contracts/consumers and affected flow checked.
- [ ] Required tests/evidence verified; stale or missing checks addressed.
- [ ] Unapproved scope changes ruled out.
- [ ] Defects returned to the same worker where practical; max three attempts total.
- [ ] Only orchestrator accepts and updates the authoritative plan checkbox.
- [ ] One concise event recorded in the owning plan's configured history location; meaningful blockers/reopenings included.
- [ ] Substantial evidence linked rather than copied; no per-attempt or checkpoint files created.

## Final integration
- [ ] All required tasks accepted.
- [ ] Cross-task contracts and module compatibility checked.
- [ ] Affected integrated flow and regressions checked.
- [ ] Required integration/phase checks completed without repeating valid task checks.
- [ ] Parent index updated only after child acceptance; approval gates respected.
- [ ] No unapproved commit, push, merge or deployment.
