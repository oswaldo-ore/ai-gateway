---
name: create-plan
description: Create dependency-aware executable plans; never implement during planning.
---
# create-plan

Read root AGENTS.md and apps/backend/AGENTS.md for backend work. Use docs/backend/README.md and only relevant standards under docs/backend/architecture/. Standards are authoritative; stop on conflicts. Inspect actual locked dependencies and scripts; prefer native framework APIs. Never invent evidence or expose secrets.

Inspect existing code, active plans and audits; reuse evidence. Define objective, scope, exclusions, decisions, risks, rollback and approval gates. Save under docs/plans/<name>/ with README.md index, phase files and HISTORY.md for evidence; small plans may use one file. Stable phase/task IDs; one authoritative checkbox per task. Each task specifies dependencies, allowed files or bounded discovery, forbidden scope, affected flows, worker profile, parallel eligibility, required Unit/Feature checks and observable acceptance. No overlapping writes or mutable test resources in parallel. Unknown scope requires serial discovery. Use actual package scripts, isolated PostgreSQL and fake external services. E2E real services only by explicit approval. Include compatibility gates from NAMING_CONVENTIONS.md, DTO.md and SEARCH_REPOSITORY.md before feature adoption. Do not duplicate Mastra or invent connected-project logic. Record unresolved decisions as gates, not approved requirements. Preserve existing IDs and evidence. Present plan for approval before execution.
