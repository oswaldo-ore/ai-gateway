# Functional impact analysis

Use this reference to reconstruct the requested behavior from executable code. Do not create a graph of the entire repository.

## Flow record
For each relevant step, record:
- Order and purpose.
- Entry/caller and called component (file:line).
- Input received and output produced; note transformations and validation.
- Decisions, identity/authorization and project/tenant scope.
- Data read/written, owner, transaction and state transition.
- External calls and side effects (provider, MCP/Mastra, queue, event, cache, outbound message).
- Observable result and relevant error/retry behavior.

## Impact boundary
1. Trace the actual path from the entry point to its observable result.
2. Trace direct consumers/callers only for contracts, schemas, events or shared state affected by the requested change.
3. Follow an indirect edge only when code evidence connects it to the outcome, security, integrity or recovery.
4. Classify impact as direct, indirect or unknown and cite the evidence.
5. Stop when behavior, data ownership, side effects and direct contract consequences are established.

## Required scenarios
Select only applicable scenarios:
- Normal success and alternate valid input.
- Invalid input, unauthorized actor and wrong project/tenant.
- Missing, stale, expired or conflicting state.
- Persistence/transaction failure and partial side effect.
- External timeout, rejection and uncertain outcome.
- Concurrent or duplicate request and retry/recovery.
- Observable response and persisted final state.

For each selected scenario, state whether it is covered by code, test evidence, both or neither. Do not invent scenarios irrelevant to the flow.

## Evidence rules
- A call edge must be supported by actual code/reference, not naming.
- A test counts only when its assertions exercise the claimed behavior.
- Record file:line for important edges and findings.
- Mark missing source, unavailable environment or unverified runtime behavior as unknown.
- Reuse existing verified maps; update only changed or uncertain edges.
