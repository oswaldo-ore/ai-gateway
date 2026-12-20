# Functional flow and change-impact analysis

Use this reference for both audit modes. Do not build a repository-wide dependency graph.

## Common flow map
For each relevant step record:
- Trigger/actor and caller → called component (path:line).
- Input and output, validation and transformations.
- Decision, authorization, project/tenant scope and state transition.
- Data owner, reads/writes, transaction and constraints.
- External calls and side effects.
- Observable result and relevant failure/retry behavior.

Prove every edge from reachable code. A shared directory, import or filename alone does not prove functional participation.

## Mode A — understand one flow
1. Start from documented behavior and actual entry point.
2. Trace the main path to the observable result.
3. Identify participating components and directly related flows only when needed to explain shared state or behavior.
4. Compare normative expectations with implementation.
5. Stop when requested behavior, contract, result and material discrepancy are clear.

Output: concise flow map, code references, documentation/code status, material findings and unknowns.

## Mode B — assess a proposed change
1. Establish the existing flow as in Mode A.
2. Identify the exact changed element: method, Action, DTO, event, schema, persisted field, config, state or external contract.
3. Search actual callers and consumers of that element.
4. For each relevant consumer, trace its own functional path from trigger to observable outcome. Example: a shared account configuration may be consumed by editing, reconnect, inbound handling, outbound sending and session management; include only flows proven in code.
5. Explain the concrete consequence of the proposed change for each flow. Say what may fail, become stale, be interrupted, change behavior or require adaptation.
6. Check relevant state ownership, side effects, transaction/rollback, concurrency, idempotency, retry and recovery.
7. Classify each flow DIRECT, INDIRECT or NOT AFFECTED and cite the code path supporting the classification.
8. Identify contracts/components to preserve, likely change locations and regression tests.

Do not claim impact merely because two flows use the same file. Show how changed behavior propagates to the flow's outcome. Do not follow unrelated consumers.

## Scenario selection
Select only scenarios relevant to the flow/change:
- Success and alternate valid input.
- Invalid input, unauthorized actor, wrong project/tenant.
- Missing, stale, expired or conflicting state.
- Persistence failure, rollback or partial side effect.
- External timeout, rejection or uncertain outcome.
- Concurrent/duplicate request, retry and recovery.
- User-visible response and persisted final state.

State whether each selected scenario is supported by code, test evidence, both or neither.

## Evidence
- A call edge requires code/reference evidence.
- A test counts only when assertions exercise the claimed behavior.
- Record exact path:line for material flow steps and findings.
- Mark unavailable source, environment or runtime behavior UNKNOWN.
- Reuse existing maps and update only changed or uncertain edges.