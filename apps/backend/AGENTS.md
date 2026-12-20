# Backend agent instructions

Read ../../docs/backend/README.md and relevant artifact specifications, starting with each Quick Contract. CreateProject is illustrative, not approved implementation. Verify installed APIs and run required targeted tests. Use native Adonis @inject() for Action injection; bind only abstract contracts or special dependencies. Follow the concrete input/output and repository boundaries in ACTION.md, DTO.md and DEPENDENCY_RULES.md: no runtime ORM operations in Application; type-only model references for same-module concrete Action signatures are permitted, while external ports remain ORM-neutral. Domain remains framework-free. PostgreSQL migration is pending.

## Action review

Apply the responsibility and complexity rules in ../../docs/backend/architecture/artifacts/application/ACTION.md before accepting any Action. Review meaningful decomposition and independent tests, not just line counts.

## Test acceptance

Use tests/unit for mandatory Action happy-path and relevant edge/failure tests, and tests/feature for Feature behavior. Do not create a separate integration suite by default. Avoid redundant tests of trivial artifacts or minor behavior-preserving edits. Follow ../../docs/backend/architecture/TESTING_STRATEGY.md.

Enforce one independent artifact per file; Controllers group related resource endpoints and delegate each to one principal Action. Keep DTOs separate from Actions and HTTP validators; declare application schemas and messages inline in their DTO; use application validation once and HTTP request validators only for transport-specific needs. See DIRECTORY_STRUCTURE.md and artifact contracts. Read ../../docs/backend/architecture/artifacts/domain/ENUM.md whenever introducing or changing an enum.

Every parameterized Action uses a concrete Input DTO and explicit return type; parameterless Actions have no DTO. Repository, Job, Adapter and Contract APIs are explicitly typed. No unknown/any placeholders or unsafe assertions. Raw ingress and DTO.from() may accept unknown for validation. Input DTOs follow Build.dto({ identity, validator, messages }) and DtoOf, subject to the compatibility gate in DTO.md; DTO.from() validates once and Actions do not repeat it. See ACTION/DTO for allowed concrete output types. Keep native HTTP context and request.

For search features follow ../../docs/backend/architecture/artifacts/infrastructure/SEARCH_REPOSITORY.md: dedicated search repository, registered typed handlers, stable sorting, trusted scope and bounded results. Use Build.searchDto only after compatibility verification.

## MVP repository policy

For the MVP, inject concrete repositories directly into Actions using native Adonis DI. Follow the repository and model boundary in docs/backend/architecture/artifacts/infrastructure/REPOSITORY.md and MODEL.md: no ORM operations in Actions; model references may be type-only. External integration contracts remain ORM-neutral.

## Framework compatibility

Before adopting a framework-sensitive convention, follow ../../docs/backend/architecture/FRAMEWORK_COMPATIBILITY.md. Do not claim compatibility without recorded verification evidence.
