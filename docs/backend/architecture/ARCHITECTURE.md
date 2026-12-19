# ARCHITECTURE

## Rules
Modular monolith; Adonis HTTP, Mastra agent/memory, Lucid persistence. Gateway owns technical identity, delivery and safety, never connected-project business logic. Optional domain only for genuine invariants. No duplicate conversational engine.

## Example
Authorized route → Controller → transport validation (when needed) → DTO.from() (application validation) → Action (use-case rules) → Concrete Lucid repository → PostgreSQL → Transformer. See [ACTION](artifacts/application/ACTION.md) and [CONTROLLER](artifacts/presentation/CONTROLLER.md).

Examples describe target architecture, not authorization to implement or evidence of tested code.

## Application responsibility boundaries
One Action per cohesive use case. Compose independent Actions only when they have meaningful responsibilities; use private methods for internal steps. A coordinating Action owns sequencing, not persistence or transport mechanics. Preserve security, transaction and recovery boundaries. See [ACTION](artifacts/application/ACTION.md) for complexity review thresholds and examples.

## Validation boundaries
Application owns VineJS input schemas declared inline in input DTOs; Domain remains library-free. Presentation validates transport-specific data only; do not duplicate application rules. DTO factories execute application schemas once before Actions. All ingress paths construct validated DTO values; Actions retain authorization and business invariants.

## Search boundary
Dedicated search repositories expose typed read/search methods; shared abstract SearchRepository coordinates registered filters, sorts, scope and Lucid pagination. Application owns validated search criteria and neutral results. See [SEARCH_REPOSITORY](artifacts/infrastructure/SEARCH_REPOSITORY.md). No generic CRUD base repository.

## Artifact documentation
Each artifact owns its responsibility, location, naming, structure, rules, examples and anti-patterns in its own specification. See the [artifact index](artifacts/README.md). Do not create a second global naming specification or repeat artifact rules in unrelated documents.

## Native framework utilities
Prefer native AdonisJS and Lucid mechanisms over custom wrappers. Use @inject() for automatic concrete dependency resolution; module Providers bind abstract contracts and special dependencies only. Do not register every Action manually. Preserve Application boundaries and framework-free Domain. See DEPENDENCY_INJECTION.md.

## MVP repository dependency
For the MVP, inject concrete repositories (including search repositories) directly into Actions using native Adonis DI. Do not create repository interfaces, abstract repository contracts or bindings solely for persistence. This is an explicit same-module Application-to-Infrastructure dependency exception; no direct Lucid/model access in Actions. Keep the shared abstract SearchRepository for implementation reuse. External integration contracts remain appropriate for real substitution boundaries.

## Framework compatibility
Verify framework-sensitive conventions against the exact installed dependency versions. Follow [FRAMEWORK_COMPATIBILITY](FRAMEWORK_COMPATIBILITY.md) before adopting a new artifact or framework integration.
