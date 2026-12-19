# Agent instructions
Read [backend standards](docs/backend/README.md). Read relevant Quick Contract and Naming Convention first, then examples and detailed rules. Architecture is authoritative; plans authorize scope, not exceptions. Stop on conflicts. Inspect existing code; no speculative abstractions, empty directories or connected-project business logic. Synthetic fixtures, no secrets or unexpected external calls. At most two independent workers; escalate after three failed attempts. Orchestrator validates evidence and ticks accepted tasks; resume from checkpoints. No remote writes or deployment without authorization. Frontend is not implemented; defer frontend documentation and framework selection.

## Action acceptance
Before accepting application changes, read docs/backend/architecture/artifacts/application/ACTION.md. Enforce one cohesive use case per Action, one public execute(), meaningful decomposition, no generic complexity dumping or circular dependencies. Review execute() over 40 lines and Actions over 100; require justification or decomposition over 200. Verify security, transaction and idempotency boundaries remain intact.

## Test acceptance
Use Unit and Feature (Japa) suites. Every new Action requires dedicated Unit coverage of happy path and relevant edge cases; every new feature requires meaningful Feature coverage. Do not generate tests for minor behavior-preserving changes or trivial artifacts already covered. Run relevant existing tests. Follow docs/backend/architecture/TESTING_STRATEGY.md; reject redundant or meaningless tests.

Mandatory file boundaries: one independent artifact per file. Controllers group related endpoints, one principal Action per method. DTOs, validators, contracts and Actions must not be co-located. Do not duplicate validation rules; application schemas own use-case input, HTTP validators only transport-specific needs. Review examples against these rules.

Mandatory typing gate: all Actions and application contracts use concrete explicitly typed inputs and outputs. Reject execute(input: unknown), any, object, generic untyped dictionaries and unsafe DTO casts. Raw external values may be unknown only locally until narrowed at the boundary. Review examples and implementation against this rule.
