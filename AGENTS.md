# Agent instructions
Read [backend standards](docs/backend/README.md). Read the relevant artifact specification and start with its Quick Contract; consult only sections needed for the task. Architecture is authoritative; plans authorize scope, not exceptions. Stop on conflicts. Inspect existing code; no speculative abstractions, empty directories or connected-project business logic. Synthetic fixtures, no secrets or unexpected external calls. At most two independent workers; escalate after three failed attempts. Orchestrator validates evidence and ticks accepted tasks; resume from checkpoints. No remote writes or deployment without authorization. F01 owns the initial administrative frontend: AdonisJS + Inertia + React/TypeScript, using shadcn-admin as a visual/component reference after compatibility and license checks. Keep it inside apps/backend unless a documented compatibility proof requires a separate workspace. Do not defer the initial dashboard to F11. For F01 UI, use shadcn-admin only as a MIT-licensed visual/source reference and selectively adopt compatible shadcn/ui components. Do not import its app, TanStack Router, Clerk auth, API/data layer, demo pages or demo data. Keep Inertia as the only page/navigation integration; render only F01-approved screens.

## Action acceptance
Before accepting application changes, read docs/backend/architecture/artifacts/application/ACTION.md. Enforce one cohesive use case per Action, one public execute(), meaningful decomposition, no generic complexity dumping or circular dependencies. Review execute() over 40 lines and Actions over 100; require justification or decomposition over 200. Verify security, transaction and idempotency boundaries remain intact.

## Controller acceptance
Follow the [Controller contract](docs/backend/architecture/artifacts/presentation/CONTROLLER.md). Adapt HTTP input through `DTO.from()` once when structured input is required, delegate each application operation to one principal Action, and map its result to HTTP. Keep business rules, repositories, Lucid and transactions out of Controllers. Translate only exceptions required by the HTTP contract; otherwise use the standard exception handler.

## Test acceptance
Use Japa and follow [Testing Strategy](docs/backend/architecture/TESTING_STRATEGY.md). Unit specs cover each new Action and its DTO validation. Feature specs cover complete use-case flows, including persistence, transactions, constraints, concurrency and isolation where applicable. Do not add standalone Repository or use-case DTO suites. Preserve and run relevant existing tests.

Mandatory file boundaries: one independent artifact per file. Controllers group related endpoints. DTOs, HTTP validators, contracts and Actions remain separate; the application schema and messages belong inside their input DTO declaration. Do not duplicate validation rules; application schemas own use-case input, HTTP validators only transport-specific needs. Review examples against these rules. Read [ENUM](docs/backend/architecture/artifacts/domain/ENUM.md) whenever introducing or changing an enum.

For Action input/output typing, follow the normative [ACTION](docs/backend/architecture/artifacts/application/ACTION.md), [DTO](docs/backend/architecture/artifacts/application/DTO.md), and [ENUM](docs/backend/architecture/artifacts/domain/ENUM.md) contracts; do not duplicate their detailed rules here. Review changes prospectively: this update does not reopen previously accepted tasks. Follow [DATABASE](docs/backend/architecture/DATABASE.md) for persistence/migration work and Infrastructure [SERVICE](docs/backend/architecture/artifacts/infrastructure/SERVICE.md), [HELPER](docs/backend/architecture/artifacts/infrastructure/HELPER.md), and [CLIENT](docs/backend/architecture/artifacts/infrastructure/CLIENT.md) where relevant. Do not change the scope or reservations of in-flight work.

## Search acceptance
For filtered/list searches use the dedicated SearchRepository pattern in docs/backend/architecture/artifacts/infrastructure/SEARCH_REPOSITORY.md. Verify registered filters/sorts, stable ordering, trusted scope, bounded unpaginated results and typed results. Executed Lucid values or explicit neutral results are allowed; unexecuted builders must not escape. Build.searchDto is subject to the compatibility gate.

## Native framework utilities
Prefer native AdonisJS and Lucid mechanisms over custom wrappers. Use @inject() for automatic concrete dependency resolution; module Providers bind abstract contracts and special dependencies only. Do not register every Action manually. Preserve Application boundaries and framework-free Domain. See DEPENDENCY_INJECTION.md.

## Service and Helper boundaries
Follow [SERVICE](docs/backend/architecture/artifacts/application/SERVICE.md) and [HELPER](docs/backend/architecture/artifacts/application/HELPER.md). Services own cohesive reusable application capabilities, not use cases; Helpers are static, pure supporting methods with no DI or side effects. Prefer private methods for intrinsic behavior, and do not split solely to evade responsibility or complexity rules.

## MVP repository policy
For the MVP, inject concrete repositories directly into Actions using native Adonis DI; do not add persistence interfaces solely for abstraction. Follow the centralized boundary in `docs/backend/architecture/DEPENDENCY_RULES.md`: no runtime model imports, queries or persistence operations in Application; type-only model references and executed model results are allowed. External integration contracts remain ORM-neutral.

## Framework compatibility
Before adopting a framework-sensitive convention, follow [FRAMEWORK_COMPATIBILITY](docs/backend/architecture/FRAMEWORK_COMPATIBILITY.md). Do not claim compatibility without recorded verification evidence.

## OpenCode skills
Use `.opencode/skills/` as workflow guidance: `create-plan` for planning, `execute-plan` for authorized implementation, `resume-plan` for interruption, `audit` for read-only findings, `review` for independent acceptance checks, `testing` for verification, and `atomic-commits` for authorized commits. Load only the relevant skill. Architecture documents remain authoritative; skills do not override them.
