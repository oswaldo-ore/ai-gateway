# Agent instructions
Read [backend standards](docs/backend/README.md). Read relevant Quick Contract and Naming Convention first, then examples and detailed rules. Architecture is authoritative; plans authorize scope, not exceptions. Stop on conflicts. Inspect existing code; no speculative abstractions, empty directories or connected-project business logic. Synthetic fixtures, no secrets or unexpected external calls. At most two independent workers; escalate after three failed attempts. Orchestrator validates evidence and ticks accepted tasks; resume from checkpoints. No remote writes or deployment without authorization. F01 owns the initial administrative frontend: AdonisJS + Inertia + React/TypeScript, using shadcn-admin as a visual/component reference after compatibility and license checks. Keep it inside apps/backend unless a documented compatibility proof requires a separate workspace. Do not defer the initial dashboard to F11. For F01 UI, use shadcn-admin only as a MIT-licensed visual/source reference and selectively adopt compatible shadcn/ui components. Do not import its app, TanStack Router, Clerk auth, API/data layer, demo pages or demo data. Keep Inertia as the only page/navigation integration; render only F01-approved screens.

## Action acceptance
Before accepting application changes, read docs/backend/architecture/artifacts/application/ACTION.md. Enforce one cohesive use case per Action, one public execute(), meaningful decomposition, no generic complexity dumping or circular dependencies. Review execute() over 40 lines and Actions over 100; require justification or decomposition over 200. Verify security, transaction and idempotency boundaries remain intact.

## Controller acceptance
Follow the [Controller contract](docs/backend/architecture/artifacts/presentation/CONTROLLER.md). Adapt HTTP input through `DTO.from()` once when structured input is required, delegate each application operation to one principal Action, and map its result to HTTP. Keep business rules, repositories, Lucid and transactions out of Controllers. Translate only exceptions required by the HTTP contract; otherwise use the standard exception handler.

## Test acceptance
Use Japa and follow [Testing Strategy](docs/backend/architecture/TESTING_STRATEGY.md). Unit specs cover each new Action and its DTO validation. Feature specs cover complete use-case flows, including persistence, transactions, constraints, concurrency and isolation where applicable. Do not add standalone Repository or use-case DTO suites. Preserve and run relevant existing tests.

Mandatory file boundaries: one independent artifact per file. Controllers group related endpoints. DTOs, HTTP validators, contracts and Actions remain separate; the application schema and messages belong inside its input DTO declaration. Do not duplicate validation rules; application schemas own use-case input, HTTP validators only transport-specific needs. Review examples against these rules.

## Mandatory typing gate
Follow [Typing Standards](docs/backend/architecture/TYPING_STANDARDS.md) for all backend code. All application contracts use concrete explicitly typed inputs and outputs. Reject `any`, broad `object`, unbounded dictionaries, unsafe assertions and arbitrary strings for closed sets. Use `unknown` only at untrusted ingress before validation and narrowing. Every enum MUST expose its own typed `label(value)` through namespace merging; no enum without a label. Use string enums only. VineJS must validate against the enum itself, and persistence/API values must use the machine value, never the label. Do not duplicate option lists or label maps.

## Search acceptance
For filtered/list searches use the dedicated SearchRepository pattern in docs/backend/architecture/artifacts/infrastructure/SEARCH_REPOSITORY.md. Verify registered filters/sorts, stable ordering, trusted scope, bounded unpaginated results and typed neutral outputs. Build.searchDto is subject to the compatibility gate.

## Native framework utilities
Prefer native AdonisJS and Lucid mechanisms over custom wrappers. Use @inject() for automatic concrete dependency resolution; module Providers bind abstract contracts and special dependencies only. Do not register every Action manually. Preserve Application boundaries and framework-free Domain. See DEPENDENCY_INJECTION.md.

## MVP repository policy
For the MVP, inject concrete repositories (including search repositories) directly into Actions using native Adonis DI. Do not create repository interfaces, abstract repository contracts or bindings solely for persistence. This is an explicit same-module Application-to-Infrastructure dependency exception; no direct Lucid/model access in Actions. Keep the shared abstract SearchRepository for implementation reuse. External integration contracts remain appropriate for real substitution boundaries.

## MVP model and naming standard
Follow the canonical naming, model location and Request/Resource rules in NAMING_CONVENTIONS.md. No parallel persistent entities or repository contracts.
See the architecture NAMING_CONVENTIONS.md compatibility gate before feature adoption.

## Mandatory compatibility checkpoint
Follow the Agent execution gate in [NAMING_CONVENTIONS](docs/backend/architecture/NAMING_CONVENTIONS.md). Do not mark compatibility or documentation consistency complete without evidence.

## OpenCode skills
Use `.opencode/skills/` as workflow guidance: `create-plan` for planning, `execute-plan` for authorized implementation, `resume-plan` for interruption, `audit` for read-only findings, `review` for independent acceptance checks, `testing` for verification, and `atomic-commits` for authorized commits. Load only the relevant skill. Architecture documents remain authoritative; skills do not override them.
