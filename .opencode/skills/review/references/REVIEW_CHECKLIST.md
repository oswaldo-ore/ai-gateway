# Review checklist

Use this checklist for each bounded review. It defines review steps, not artifact design rules. For detailed requirements, open the matching normative document under `docs/backend/architecture/artifacts/` and the relevant shared architecture guidance. Do not copy those rules here.

## 1. Scope and intent

- [ ] Read `AGENTS.md`, task acceptance criteria, relevant plan/decision and explicit exclusions.
- [ ] Establish the merge-base diff and working-tree status; preserve unrelated work in progress.
- [ ] Identify the behavior intended to change and behavior that must remain unchanged.
- [ ] Separate introduced changes from pre-existing defects and unrelated files.

## 2. Normative standards

- [ ] Classify every changed file by artifact type.
- [ ] Read the matching artifact specification under `docs/backend/architecture/artifacts/` for every changed artifact.
- [ ] Read only the shared architecture documents relevant to this change (dependencies/DI, database, testing, security or framework compatibility as applicable).
- [ ] Verify the implementation against those sources; do not substitute personal preferences or duplicate their rules in this checklist.
- [ ] Record a missing, ambiguous or contradictory standard as a documentation gap; do not invent a rule.

## 3. Level 1 — Changed artifacts

- [ ] Does each changed artifact perform the responsibility assigned to it by its standard?
- [ ] Is the implementation correct for its stated inputs, outputs and state transitions?
- [ ] Are types and contracts explicit and compatible with the actual values?
- [ ] Are error paths handled deliberately without swallowing failures or returning misleading success?
- [ ] Is the code cohesive, understandable and no more complex than the requirement needs?
- [ ] Does it reuse an existing project/framework capability instead of adding unnecessary duplicate logic or abstraction?
- [ ] Are associated tests meaningful and consistent with the changed behavior?

For each artifact, use its own specification for the detailed checks. Do not create a second, abbreviated version of ACTION, DTO, REPOSITORY, CONTROLLER, CLIENT, ADAPTER, MODEL, MIGRATION or other artifact rules here.

## 4. Level 2 — Direct dependencies and consumers

- [ ] Identify the direct callers and direct dependencies needed to understand the changed behavior.
- [ ] Check that changed inputs, outputs, errors and state assumptions remain compatible at those boundaries.
- [ ] Check that responsibility has not moved into the wrong layer or been hidden behind a pass-through abstraction.
- [ ] Follow the principal Action to the actual use-case decisions, and compare overlapping rules or writes in the affected flow.
- [ ] Check only the direct consumers/producers whose behavior or contract can be affected by this diff.
- [ ] Do not recursively inspect unrelated or merely adjacent modules.

## 5. Level 3 — Affected functional flow

- [ ] Trace the relevant entry point through the changed boundary to the observable result or side effect.
- [ ] Verify the expected success path.
- [ ] Verify the material alternate, invalid-input, failure and retry paths for this change.
- [ ] Confirm that the change preserves relevant authorization, project isolation, transaction, idempotency and recovery guarantees.
- [ ] Confirm that no unintended side effect, duplicate operation or misleading user/system response is introduced.
- [ ] Stop once the affected functional behavior and its contract are established.

## 6. Risk-specific checks — only when applicable

- [ ] Security/authentication/authorization and project or tenant isolation.
- [ ] Persistence constraints, transaction participation, rollback and data integrity.
- [ ] For composed writes, check that each step joins the same transaction and a late failure rolls back earlier writes.
- [ ] Concurrency, duplicate delivery, idempotency and uncertain outcomes.
- [ ] External client/adapter behavior, timeout, cancellation, retry and provider compatibility.
- [ ] Performance or resource use where the changed path creates a credible concern.
- [ ] Backward compatibility for a contract or persisted data format that actually changes.

Do not mark an inapplicable category as a defect. Do not expand the review simply to complete every category.

## 7. Tests and evidence

- [ ] Tests assert observable behavior and important regression conditions, not only internal implementation details.
- [ ] Mocks/fakes preserve the relevant external contract and do not hide the failure being reviewed.
- [ ] Existing passing evidence is reused unless the change invalidates it.
- [ ] Required checks are safe, authorized and run in the prescribed isolated environment.
- [ ] Static inspection, typecheck/build, automated tests and live integration are reported as distinct evidence types.
- [ ] No claim of runtime/provider verification is made without actually performing it.

## 8. Scope stop rule

- [ ] Review is limited to Level 1, Level 2 and Level 3.
- [ ] Any expansion beyond Level 3 is justified by concrete security, isolation, data-integrity or blocking evidence and is kept as narrow as possible.
- [ ] Unrelated observations are recorded separately without triggering a wider audit.
- [ ] No full-repository audit, broad refactor or repeated investigation is introduced into an ordinary review.

## 9. Findings and decision

- [ ] Every finding has severity, exact file/line, evidence, expected behavior, violated requirement/standard, impact and concrete correction.
- [ ] Confirmed defects, risks, observations and unknowns are clearly distinguished.
- [ ] No subjective style preference is presented as a defect.
- [ ] Verdict is APPROVED, CHANGES_REQUIRED or BLOCKED based on acceptance criteria and evidence.
- [ ] Review remains read-only; no fixes, commits or unrequested report files are created.
