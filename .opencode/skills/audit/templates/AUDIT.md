# Audit: <functional investigation | change-impact audit>

- **Revision:** <commit SHA / branch>
- **Mode:** FUNCTIONAL INVESTIGATION / CHANGE-IMPACT AUDIT
- **Request/scope:** <behavior or proposed change; exclusions>
- **Documentation:** <normative documents consulted>
- **Entry point:** <actual trigger, path:line>
- **Status:** COMPLETE / BLOCKED

## Actual flow
<Concise ordered flow from trigger to observable outcome. Every important step has path:line.>

## Documentation vs implementation
| Expected rule (document + section) | Actual code (path:line) | Status (MATCH/MISMATCH/UNKNOWN) |
|---|---|---|

## Related / affected functional flows
<Mode A: include only flows needed to explain behavior. Mode B: include proven consumers and downstream flows.>

| Flow and trigger | Code path (path:line) | Relationship / impact | Classification |
|---|---|---|---|

## Findings
| ID | Type (DEFECT/RISK/UNKNOWN) | Severity | Location | Evidence and expected vs actual | Affected flow / consequence | Correction / regression |
|---|---|---|---|---|---|---|

No compliant rows. Do not list files merely inspected.

## Change considerations
<Mode B only: contracts/components to preserve, likely change locations and regression tests. Omit in Mode A.>

## Verification and limitations
| Check / command | Evidence (static/build/test/live) | Result / limitation |
|---|---|---|

<Keep concise. No code changes and no plan creation.>