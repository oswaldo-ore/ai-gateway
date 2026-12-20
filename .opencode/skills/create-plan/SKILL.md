---
name: create-plan
description: Design precise, dependency-aware executable plans with bounded tasks and verification.
---
# Create plan

Read AGENTS.md if not loaded, requirements, relevant architecture and existing audits/code. Reuse findings and link evidence; investigate only uncertain flows. Identify scope, exclusions, constraints, affected consumers, compatibility, risks and rollback.

## Scope approval
- Use decisions and approvals already explicit in the conversation; do not ask for them again.
- If functional scope is not approved, present a concise checklist of capabilities and material edge cases, plus exclusions. Ask the owner to approve, remove or defer items. Stop detailed planning until approved.
- Ask only about contradictions or missing decisions that materially change behavior, architecture, security or acceptance. Do not block on details the plan can safely specify.
- Scope approval is not task acceptance.

## Artifact selection
Read [artifacts/INDEX.md](artifacts/INDEX.md). Select the minimum useful artifacts and read only their contracts. PLAN is mandatory; others are optional. Use inline sections when sufficient. No empty, speculative or duplicate documents. Each fact has one authoritative owner; link rather than copy. Preserve existing paths, IDs and evidence when revising.

## Build the plan
- Choose the simplest solution that satisfies the approved scope. Record material decisions and unresolved approval gates.
- Define phases and bounded tasks with stable IDs, dependencies, allowed scope, affected flow, complexity, parallel eligibility, observable acceptance and required tests.
- Assign each executable task exactly one ID and one authoritative acceptance checkbox in its phase/task document. Parent indexes link or summarize; they do not duplicate task checkboxes.
- These plan task IDs are the identifiers for execution. Workers, the orchestrator and HISTORY use the existing ID unchanged. Do not invent execution-only task IDs, duplicate task lists or create files/folders per task.
- A task is parallelizable only when dependencies, write sets and mutable test resources are independent. Otherwise execute serially.
- For tests, follow docs/backend/architecture/TESTING_STRATEGY.md; specify mocks and relevant regression checks.
- Avoid speculative refactors and duplicated features.

## Save and validate
Save plans under docs/plans/<kebab-case-name>/. Use one README with sections for small plans, separate phase files for medium plans, and linked subplans only for large plans. Follow the selected artifact contracts for optional documents and nested indexes. Keep execution history in the owning plan, inline or in HISTORY.md; reference the same plan task IDs. Do not create a separate execution directory or per-task files unless substantial evidence requires an evidence file.
- Record execution authorization in the owning plan index only when granted; planning approval is not execution authorization.
- When revising, preserve approved scope, task IDs, paths and existing evidence. Change IDs only when the task itself is replaced or split in the plan, and update all references consistently before execution.
- Validate that dependencies are acyclic, tasks are bounded, every task has acceptance and verification, and each task has one source of truth.
- Present the plan, material decisions, dependencies, risks and verification for owner approval. Planning never executes tasks or marks work complete.

## AI Gateway gates
Read apps/backend/AGENTS.md and docs/backend/README.md. Check native Adonis/Lucid/Vine/Japa/Mastra compatibility against applicable artifact standards before adopting APIs. Inspect actual scripts and locked versions. Use isolated PostgreSQL and fake external services. Keep Gateway free of connected-project business logic; avoid speculative abstractions and duplicated Mastra behavior. Real E2E requires explicit authorization. Record unresolved decisions as approval gates.
