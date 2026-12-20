# Audit checklist

Select one mode from the request. Both modes compare normative documentation with real, reachable code. Mark applicable items verified, not applicable (with reason) or unknown.

## Common — documentation and actual flow
- [ ] Expected behavior, actor, constraints, states and scope identified from relevant documentation.
- [ ] Normative standards for involved artifacts consulted; descriptive docs treated as potentially stale.
- [ ] Actual entry point and reachability confirmed.
- [ ] Input validation, decisions, authorization and project/tenant scope traced where applicable.
- [ ] Actions/services, data reads/writes, transaction boundaries and external side effects traced where applicable.
- [ ] Observable result and relevant failure/retry/recovery paths identified.
- [ ] Documentation compared with implementation: MATCH / MISMATCH / UNKNOWN.
- [ ] Important flow edges and findings have exact path:line references.
- [ ] Static, build, test and live evidence distinguished; test assertions inspected.
- [ ] No code, tests, plans or standards modified.

## Mode A — Functional investigation
- [ ] Main flow explained from trigger to observable outcome.
- [ ] Actual participating components/contracts identified with references.
- [ ] Only directly related flows needed to explain behavior included.
- [ ] Current implementation status and material defects, risks or unknowns stated.
- [ ] No broad downstream impact inventory added.

## Mode B — Change-impact audit
- [ ] Proposed change and likely changed contracts/data/state identified.
- [ ] Direct callers/consumers of affected elements located.
- [ ] Each relevant affected functional flow traced from its own trigger to outcome.
- [ ] Impact beyond the shared file/Action explained with evidence.
- [ ] Each flow classified DIRECT / INDIRECT / NOT AFFECTED.
- [ ] Side effects, stale state, interruption, failure, concurrency, retry and recovery checked when relevant.
- [ ] Contracts/components to preserve, likely change locations and regression tests identified.
- [ ] Indirect tracing stopped when no evidence connects the path to the change.

## Report quality
- [ ] Findings distinguish DEFECT / RISK / UNKNOWN and use justified severity.
- [ ] Each finding includes evidence, functional impact, correction and regression scenario.
- [ ] Report contains only useful flow context and actionable findings; no compliant-file inventory.