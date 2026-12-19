---
name: audit
description: Trace actual behavior and audit architecture without modifying code.
---
# audit

Read root AGENTS.md and apps/backend/AGENTS.md for backend work. Use docs/backend/README.md and only relevant standards under docs/backend/architecture/. Standards are authoritative; stop on conflicts. Inspect actual locked dependencies and scripts; prefer native framework APIs. Never invent evidence or expose secrets.

For full architecture audit inventory all tracked backend source, tests, configuration and relevant docs; inspect every applicable artifact, not just changed files. For scoped audits trace entry points, callers, validation, authorization, persistence, external effects, failure/retry and reverse consumers. Compare actual paths, naming, responsibility, dependency direction, typing, Action complexity, DTO validation ownership, concrete repository injection, model placement, native APIs and tests against exact normative sections. Distinguish starter code from approved target and verified exceptions. Check tenant isolation, credentials, SSRF, idempotency and transactions where applicable. Delegate independent read-only scopes if useful; orchestrator reconciles. Use safe isolated checks only when authorized. Static inspection is not runtime proof.

Save one concise matrix in docs/audits/<name>/AUDIT.md or the active plan audits directory. Report only findings, not compliant artifacts: ID | severity | file:line | violated document/section | observed issue | exact correction (including destination path if misplaced) | verification needed. CRITICAL: security, integrity or blocking architectural violation; MEDIUM: meaningful defect or maintainability violation; LOW: minor or deferrable deviation. Mark confirmed versus risk/unknown. Include coverage counts, uninspected scope and blockers briefly. No duplicate reports or automatic fixes. A completed audit is not proof of compliance.
