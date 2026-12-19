---
name: atomic-commits
description: Organize accepted changes into coherent reversible Git commits.
---
# atomic-commits

Read root AGENTS.md and apps/backend/AGENTS.md for backend work. Use docs/backend/README.md and only relevant standards under docs/backend/architecture/. Standards are authoritative; stop on conflicts. Inspect actual locked dependencies and scripts; prefer native framework APIs. Never invent evidence or expose secrets.

Inspect branch, status, staged/unstaged/untracked changes and recent history. Group by logical purpose and dependencies, not per file. Preserve unrelated work and worker reservations. Stage explicit paths or hunks; inspect staged diff and diff --check, verify no secrets and required tests/hooks. Use Conventional Commits (e.g. feat(projects): add project creation). Do not bypass hooks, rewrite history, reset, clean or force push without explicit approval. Local commits require authorization; push, branch creation, PR, merge and deployment require separate authorization. Orchestrator alone manages commits; workers report files and evidence. Verify commit SHA and status, record task IDs and checks in plan history. A commit is not acceptance. Resume by inspecting existing history; never duplicate commits.
