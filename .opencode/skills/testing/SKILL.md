---
name: testing
description: Verify backend behavior using native Japa and isolated resources.
---
# testing

Read root AGENTS.md and apps/backend/AGENTS.md for backend work. Use docs/backend/README.md and only relevant standards under docs/backend/architecture/. Standards are authoritative; stop on conflicts. Inspect actual locked dependencies and scripts; prefer native framework APIs. Never invent evidence or expose secrets.

Read TESTING_STRATEGY.md and artifacts/testing/TEST.md. Inspect package.json, adonisrc.ts, tests/bootstrap.ts, environment and actual scripts before executing. Verify isolated test database and synthetic fixtures; block external transport or use typed fakes, never live credentials. Unit tests per Action with meaningful success and failure/edge behavior; Feature tests per feature for wiring, HTTP, persistence and authorization as applicable. Use concrete repository structural doubles only when compatible, otherwise verified typed mocks/native swaps restored after each test. No production repository contracts or unsafe casts solely for testing. Test DTO normalization and search shared behavior once; resource-specific filters and scope with isolated PostgreSQL. Avoid duplicate trivial assertions. Run targeted checks first, phase regressions when required. Report commands, exit codes, counts, failures, skipped checks and blockers; no PASS without evidence. E2E real providers only with explicit approval. Do not weaken tests or change unrelated code to make tests pass.
