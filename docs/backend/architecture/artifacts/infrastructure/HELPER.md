# HELPER

## Quick Contract
- Responsibility: Small deterministic pure static support for an infrastructure owner.
- Location: `apps/backend/src/modules/{module}/infrastructure/helpers`; shared only when genuinely cross-module and neutral.
- Naming: `{capability}.helper.ts` / `{Capability}Helper`.
- Dependencies: No DI, I/O, mutable state, framework services, clients, adapters, repositories, or SDKs.
- Testing: Test through the owner by default; focus separately only for complex pure behavior.

## Responsibility
An Infrastructure Helper contains small, cohesive, deterministic calculations that support an infrastructure artifact without owning an application capability or protocol interaction. Prefer a private method on the owning class when the behavior is intrinsic. This is not a place to move transport, mapping, persistence, workflow, or business rules.

## Rules
- Use concrete explicit input and output types and existing types where suitable.
- Do not read time, randomness, environment, or external state; do not mutate shared or caller-owned values.
- Keep one responsibility per file. Do not create generic `utils`, `common`, or dumping-ground helpers.
- Keep enum metadata with its enum (see [ENUM](../domain/ENUM.md)) and DTO schemas/messages with their DTO (see [DTO](../application/DTO.md)).
- A reusable provider/SDK capability belongs in an Infrastructure [Service](SERVICE.md), transport in a [Client](CLIENT.md), and mapping in an [Adapter](ADAPTER.md).

## Testing
Verify through the owning infrastructure behavior; avoid redundant standalone suites for trivial helpers. Use focused tests for non-trivial pure behavior not adequately exercised by consumers.
