# Functional audit checklist

Use for the requested behavior, not as a repository-wide inventory. Mark each item verified, not applicable (with reason) or unknown. Never mark an item verified from naming or assumptions.

## Scope and entry
- [ ] Expected behavior, actor, exclusions and audit boundary identified.
- [ ] Actual entry point located and reachability confirmed.
- [ ] Existing plan, requirements and relevant normative standards consulted.

## Real execution flow
- [ ] Input parsing, validation, normalization and rejection traced.
- [ ] Identity, authorization and project/tenant scope checked where relevant.
- [ ] Actual Action/service calls and decision points traced.
- [ ] Reads, writes, constraints and transaction/rollback behavior checked where relevant.
- [ ] External calls, adapters, queues, events, cache and outbound effects traced where relevant.
- [ ] Observable result and user/system-visible state identified.
- [ ] Relevant alternate, failure, timeout, retry, duplicate and recovery paths checked.

## Contracts and impact
- [ ] Data shape and meaning preserved across each relevant boundary.
- [ ] Direct callers/consumers of affected contracts, schemas and events checked.
- [ ] Dependency direction and artifact responsibility compared with normative standards.
- [ ] Indirect dependencies followed only when evidence connects them to the audited outcome.
- [ ] Unverified edges marked unknown; unrelated paths left out of scope.

## Evidence and result
- [ ] Tests inspected for meaningful assertions, not just existence or names.
- [ ] Static, build, automated-test and live-integration evidence distinguished.
- [ ] Exact commands/results and environment limitations recorded.
- [ ] Each finding has evidence, impact, correction and regression scenario.
- [ ] Confirmed defects, risks and unknowns are not conflated.
- [ ] No code or unrelated files modified.
