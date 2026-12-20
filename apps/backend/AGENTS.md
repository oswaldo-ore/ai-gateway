# Backend agent instructions

Read ../../docs/backend/README.md and relevant artifact specifications, starting with each Quick Contract. CreateProject is illustrative, not approved implementation. Verify installed APIs and run required targeted tests. Use native Adonis @inject() for Action injection; bind only abstract contracts or special dependencies. Follow the concrete input/output and repository boundaries in ACTION.md, DTO.md and DEPENDENCY_RULES.md: no runtime ORM operations in Application; type-only model references for same-module concrete Action signatures are permitted, while external ports remain ORM-neutral. Domain remains framework-free. PostgreSQL migration is pending.

## Action review

Apply the responsibility and complexity rules in ../../docs/backend/architecture/artifacts/application/ACTION.md before accepting any Action. Review meaningful decomposition and independent tests, not just line counts.

## Test acceptance

Use tests/unit for mandatory Action happy-path and relevant edge/failure tests, and tests/feature for Feature behavior. Do not create a separate integration suite by default. Avoid redundant tests of trivial artifacts or minor behavior-preserving edits. Follow ../../docs/backend/architecture/TESTING_STRATEGY.md.

Enforce one independent artifact per file; Controllers group related resource endpoints and delegate each to one principal Action. Keep DTOs separate from Actions and HTTP validators; declare application schemas and messages inline in their DTO; use application validation once and HTTP request validators only for transport-specific needs. See DIRECTORY_STRUCTURE.md and artifact contracts. Read ../../docs/backend/architecture/artifacts/domain/ENUM.md whenever introducing or changing an enum.

Follow the normative [ACTION](../../docs/backend/architecture/artifacts/application/ACTION.md), [DTO](../../docs/backend/architecture/artifacts/application/DTO.md), and [ENUM](../../docs/backend/architecture/artifacts/domain/ENUM.md) contracts for application typing; do not duplicate their detailed rules here. For persistence/migrations use [DATABASE](../../docs/backend/architecture/DATABASE.md); for Infrastructure [SERVICE](../../docs/backend/architecture/artifacts/infrastructure/SERVICE.md), [HELPER](../../docs/backend/architecture/artifacts/infrastructure/HELPER.md), and [CLIENT](../../docs/backend/architecture/artifacts/infrastructure/CLIENT.md), consult the owning contracts. Preserve native HTTP context and request. Review changes prospectively and do not reopen accepted tasks or change current work reservations.

For search features follow ../../docs/backend/architecture/artifacts/infrastructure/SEARCH_REPOSITORY.md: dedicated search repository, registered typed handlers, stable sorting, trusted scope and bounded results. Use Build.searchDto only after compatibility verification.

## MVP repository policy

For the MVP, inject concrete repositories directly into Actions using native Adonis DI. Follow the repository and model boundary in docs/backend/architecture/artifacts/infrastructure/REPOSITORY.md and MODEL.md: no ORM operations in Actions; model references may be type-only. External integration contracts remain ORM-neutral.

## Framework compatibility

Before adopting a framework-sensitive convention, follow ../../docs/backend/architecture/FRAMEWORK_COMPATIBILITY.md. Do not claim compatibility without recorded verification evidence.
