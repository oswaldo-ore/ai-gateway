# ARCHITECTURE

## Rules
Modular monolith; Adonis HTTP, Mastra agent/memory, Lucid persistence. Gateway owns technical identity, delivery and safety, never connected-project business logic. Optional domain only for genuine invariants. No duplicate conversational engine.

## Example
Authorized route → Controller → transport validation (when needed) → DTO → Action (application validation and use-case rules) → Repository port → Lucid repository → PostgreSQL → Transformer. See [ACTION](artifacts/application/ACTION.md) and [CONTROLLER](artifacts/presentation/CONTROLLER.md).

Examples describe target architecture, not authorization to implement or evidence of tested code.

## Application responsibility boundaries
One Action per cohesive use case. Compose independent Actions only when they have meaningful responsibilities; use private methods for internal steps. A coordinating Action owns sequencing, not persistence or transport mechanics. Preserve security, transaction and recovery boundaries. See [ACTION](artifacts/application/ACTION.md) for complexity review thresholds and examples.

## Validation boundaries
Application owns reusable VineJS input schemas; Domain remains library-free. Presentation validates transport-specific data only; do not duplicate application rules. Actions with runtime input schemas validate before side effects, regardless of caller.
