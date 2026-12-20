# PHASE

## Purpose / output
<stable-id>_<TITLE>.md

## Use when
A phase needs independent navigation or bounded execution context.

## Do not use when
Tasks fit clearly in the owning plan.

## Contract
Own only the information described by the template. Link existing authoritative sources; omit irrelevant optional sections. Never invent evidence or expand approved scope.

- Functional-scope checkboxes represent owner-reviewed outcomes; they are not executable tasks or scheduling authority.
- Each executable task has exactly one authoritative acceptance checkbox: the task header containing its existing task ID.
- Ordered implementation steps may use progress checkboxes, but they are subordinate progress markers only. They never create task IDs, authorize independent dispatch, or determine task acceptance.
- The orchestrator may update step markers to reflect verified progress. Only the orchestrator may check the task's authoritative acceptance checkbox after all task acceptance criteria pass.
- Phase acceptance is evaluated only after all required task acceptance checkboxes are complete and phase-level integration criteria pass.

## Template
```markdown
# <Phase ID> — <Title>
## Functional scope
- [ ] <approved outcome>
## Prerequisites
## Tasks
- [ ] <Task ID> — <title>
  - Objective and ordered steps:
    1. <step>
    2. <step>
  - Dependencies and gates:
  - Complexity / worker / parallel eligibility:
  - Allowed scope / exclusions / expected files / shared resources:
  - Relevant contracts and affected flows:
  - Acceptance / tests:
  - Evidence: pending
## Phase acceptance
## Blockers
```
