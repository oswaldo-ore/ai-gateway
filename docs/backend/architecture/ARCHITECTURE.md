# ARCHITECTURE

## Rules
Modular monolith; Adonis HTTP, Mastra agent/memory, Lucid persistence. Gateway owns technical identity, delivery and safety, never connected-project business logic. Optional domain only for genuine invariants. No duplicate conversational engine.

## Example
Authorized route → Controller → transport validation (when needed) → DTO.from() (application validation) → Action (use-case rules) → Concrete Lucid repository → PostgreSQL → Transformer. See [ACTION](artifacts/application/ACTION.md) and [CONTROLLER](artifacts/presentation/CONTROLLER.md).

Examples describe target architecture, not authorization to implement or evidence of tested code.

## Application responsibility boundaries
One Action per cohesive use case. Compose independent Actions only when they have meaningful responsibilities; use private methods for intrinsic steps. A [Service](artifacts/application/SERVICE.md) may own a cohesive reusable application capability, but never replaces an Action or owns use-case sequencing. A [Helper](artifacts/application/HELPER.md) is a small pure supporting static method. A coordinating Action owns sequencing, not persistence or transport mechanics. Preserve security, transaction and recovery boundaries. See [ACTION](artifacts/application/ACTION.md) for complexity review thresholds and examples.

## Responsibility ownership
| Artifact | Owns | Does not own |
| --- | --- | --- |
| [Action](artifacts/application/ACTION.md) | One application use case, including its policy, sequencing, authorization, and transaction boundary; concrete signatures may use type-only model references | HTTP/transport mechanics, runtime ORM/persistence operations, external protocol mechanics |
| [Service](artifacts/application/SERVICE.md) | A cohesive reusable application capability delegated to by use cases | A use case, workflow coordination, persistence, HTTP, external transport |
| [Helper](artifacts/application/HELPER.md) | Small, deterministic pure static supporting methods | DI, I/O, business ownership, authorization, mutable state |
| [DTO](artifacts/application/DTO.md) | A validated typed input contract, or explicit internal/output data type; input DTO owns its application schema and messages | Workflow or persistence |
| [Enum](artifacts/domain/ENUM.md) | A finite code-owned vocabulary and its same-file metadata | Dynamic options, workflow, persistence |
| [Contract](artifacts/application/CONTRACT.md) | A neutral external integration boundary with real substitution need | Persistence abstraction by default or use-case execution |
| [Repository](artifacts/infrastructure/REPOSITORY.md) | Persistence and executed model/collection/array/paginator or neutral typed results, including participation in the use case's transaction context | Use-case policy, transport, provider protocol |
| [Client](artifacts/infrastructure/CLIENT.md) | Bounded external transport | Application workflow or business rules |
| [Infrastructure Service](artifacts/infrastructure/SERVICE.md) | Reusable infrastructure capability | Application use-case policy, persistence or transport ownership |
| [Infrastructure Helper](artifacts/infrastructure/HELPER.md) | Small pure infrastructure support | I/O, SDK access, workflow or business rules |
| [Adapter](artifacts/infrastructure/ADAPTER.md) | Protocol/SDK mapping to or from a neutral contract | Workflow, transaction ownership, application policy |
| [Controller](artifacts/presentation/CONTROLLER.md) | HTTP adaptation, DTO construction, and response mapping while delegating each operation to one principal Action | Business rules, repository coordination, Lucid, transaction ownership |

A repository may call a cohesive Application Service for a shared application capability only where this does not move use-case policy into persistence. The coordinating Action remains the owner of sequencing and transaction policy; repository work must use the supplied/shared transaction context and must not independently commit atomic work. Avoid runtime dependency cycles and keep repository-to-Application references narrow and explicit.

## Validation boundaries
Application owns VineJS input schemas declared inline in input DTOs; Domain remains library-free. Presentation validates transport-specific data only; do not duplicate application rules. DTO factories execute application schemas once before Actions. All ingress paths construct validated DTO values; Actions retain authorization and business invariants.

## Search boundary
Dedicated search repositories expose typed read/search methods; shared abstract SearchRepository coordinates registered filters, sorts, scope and Lucid pagination. Search results may be executed Lucid values or explicit neutral results. See [SEARCH_REPOSITORY](artifacts/infrastructure/SEARCH_REPOSITORY.md). No generic CRUD base repository.

## Artifact documentation
Each artifact owns its responsibility, location, naming, structure, rules, examples and anti-patterns in its own specification. See the [artifact index](artifacts/README.md). Do not create a second global naming specification or repeat artifact rules in unrelated documents.

## Native framework utilities
Prefer native AdonisJS and Lucid mechanisms over custom wrappers. Use @inject() for automatic concrete dependency resolution; module Providers bind abstract contracts and special dependencies only. Do not register every Action manually. Preserve Application boundaries and framework-free Domain. See DEPENDENCY_INJECTION.md.

## MVP repository dependency
For the MVP, inject concrete repositories directly into Actions using native Adonis DI; do not add persistence interfaces solely for abstraction. Follow [dependency rules](DEPENDENCY_RULES.md): no runtime model imports, queries or persistence operations in Application; type-only model references and executed model results are allowed. External integration contracts remain ORM-neutral.

## Framework compatibility
Verify framework-sensitive conventions against the exact installed dependency versions. Follow [FRAMEWORK_COMPATIBILITY](FRAMEWORK_COMPATIBILITY.md) before adopting a new artifact or framework integration.
