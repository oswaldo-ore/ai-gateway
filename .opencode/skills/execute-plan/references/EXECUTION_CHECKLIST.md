# Execution checklist

Use during execute-plan. The orchestrator owns every acceptance and progress update.

## Before work
- [ ] Authorization, active plan, dependencies, branch and existing changes checked.
- [ ] Objective, exclusions and acceptance criteria are clear.
- [ ] Worker availability and task independence checked; no overlapping writes/resources.
- [ ] Delegation uses templates/TASK_ASSIGNMENT.md; direct work uses the same scope and acceptance criteria.
- [ ] File/resource reservations recorded in assignment context.

## For each task
- [ ] Actual diff and changed files inspected.
- [ ] Acceptance criteria and exclusions verified.
- [ ] Applicable artifact standards and relevant shared rules checked.
- [ ] Direct contracts/consumers and affected flow checked.
- [ ] Required tests/evidence verified; stale or missing checks addressed.
- [ ] Unapproved scope changes ruled out.
- [ ] Defects returned to the same worker where practical; max three attempts total.
- [ ] Only orchestrator accepts, updates the plan checkbox and appends one History event.
- [ ] Meaningful blockers and reopenings recorded in History.
- [ ] Substantial evidence linked from History; no per-attempt or checkpoint files created.

## Final integration
- [ ] All required tasks accepted.
- [ ] Cross-task contracts and module compatibility checked.
- [ ] Affected integrated flow and regressions checked.
- [ ] Required integration/phase checks completed without repeating valid task checks.
- [ ] Parent index updated only after child acceptance; approval gates respected.
- [ ] No unapproved commit, push, merge or deployment.
