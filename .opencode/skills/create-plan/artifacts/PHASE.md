# PHASE
## Purpose / output
<stable-id>_<TITLE>.md
## Use when
A phase needs independent navigation or bounded execution context.
## Do not use when
Tasks fit clearly in the owning plan.
## Contract
Own only the information described by the template. Link existing authoritative sources; omit irrelevant optional sections. Never invent evidence or expand approved scope. Functional scope checkboxes are owner-review items, not scheduling or task acceptance. Each executable task has one authoritative acceptance checkbox.
## Template
```markdown
# <Phase ID> — <Title>
## Functional scope
- [ ] <approved outcome>
## Prerequisites
## Tasks
- [ ] <Task ID> — <title>
  - Objective and ordered steps:
  - Dependencies and gates:
  - Complexity / worker / parallel eligibility:
  - Allowed scope / exclusions / expected files / shared resources:
  - Relevant contracts and affected flows:
  - Acceptance / tests:
  - Evidence: pending
## Phase acceptance
## Blockers
```
