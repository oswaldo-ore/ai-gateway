---
name: review
description: Independently review changes and affected flows against acceptance and architecture.
---
# review

Read root AGENTS.md and apps/backend/AGENTS.md for backend work. Use docs/backend/README.md and only relevant standards under docs/backend/architecture/. Standards are authoritative; stop on conflicts. Inspect actual locked dependencies and scripts; prefer native framework APIs. Never invent evidence or expose secrets.

Inspect baseline, diff, task criteria and relevant artifact rules. Trace changed callers and downstream effects; verify naming, placement, one artifact per file, Action cohesion, validation ownership, explicit types, native DI, concrete repositories, neutral DTO results, security, isolation, transactions, concurrency, idempotency, errors and regressions. Inspect actual test coverage and external isolation per TESTING_STRATEGY.md. Reuse valid evidence but independently inspect uncertain edges. Run missing safe authorized checks only. Distinguish pre-existing issues, regressions, confirmed defects and unknowns. Report only findings in the audit matrix format (CRITICAL/MEDIUM/LOW), exact file/line and standard, correction and verification. Verdict APPROVED only with all required evidence; CHANGES_REQUIRED for defects; BLOCKED for missing material evidence. Read-only; no fixes or checklist changes. Save report only if requested; orchestrator owns acceptance.
