---
name: execute-plan
description: Orchestrate authorized plan tasks through bounded delegation, individual verification and final integration.
---
# Execute plan

## Authority and mode
The primary orchestrator owns scope, scheduling, decisions, task completion, plan checklists and execution history. Use the model and reasoning level configured for the orchestrator agent; this skill does not override agent configuration. `/next` executes one task; `/execute-plan` continues only through the explicitly authorized phase or task range. Never cross approval gates. Read AGENTS.md if not loaded, the active plan index and only relevant sections/subplans. Read history and evidence selectively. Record authorized execution scope and mode in the owning index when granted or changed. On interruption use resume-plan and reuse its recovery results. Inspect branch and local changes once at entry or when state changes. Preserve unrelated work.

## 1. Prepare tasks
1. Select only unchecked executable task-completion items whose dependencies are satisfied. Functional-scope checkboxes and subordinate step checkboxes are not scheduling authority.
2. Use the task ID and title exactly as defined in the active plan. Never invent execution-only IDs or silently split a planned task. If decomposition is necessary, update the plan and obtain approval first.
3. Identify objective, completion criteria, dependencies, affected flow, required checks and exclusions.
4. Check branch and working-tree changes once at entry or when state changes.
5. Delegate implementation first when a suitable worker is available. Otherwise implement directly with the same scope and completion criteria.
6. Do not start work beyond the authorized scope.

## 2. Delegate safely
- The primary orchestrator owns recovery, dependency/architecture decisions, supervision, integration and completion verification. Its model and reasoning level come from the configured OpenCode agent profile.
- Use configured `worker-low` for small/mechanical changes and straightforward tests; use `worker-medium` for compatibility, technical investigation and difficult regressions. Verify agent, model and variant references against the available OpenCode catalog; never guess or claim an unverified profile. Reuse a suitable worker. If only one suitable worker is available, work serially.
- Delegate at most two implementation tasks concurrently, and only when dependencies, write sets and mutable resources are independent. If files overlap, serialize or use isolated Git worktrees and integrate in order.
- TypeScript/AdonisJS compatibility and Japa/testing may be separate assignments only when independent. Keep Docker and testing-guard ownership separate. Serialize framework changes and regressions that depend on them.
- Before dispatch, use `templates/TASK_ASSIGNMENT.md`. Include exact plan task ID/title, objective, minimal context, allowed/prohibited files, dependencies, completion criteria, required checks, resources and return format. Name applicable standards instead of copying them.
- Record active file/resource reservations in the assignment context: task, worker/session, exact write set, mutable resources and release condition. Shared reads are allowed. The orchestrator must not edit reserved files. Workers request approval before expanding their write set.
- Workers must not spawn workers, change plan scope, edit shared checklists or execution history, mark tasks complete or verify/accept their own work.
- If delegation is unavailable or prohibited, or no suitable worker exists, state why before implementing directly. Never invent a delegation or report.

## 3. Implement and supervise
- Workers report completed, blocked or needs-guidance using the return format in TASK_ASSIGNMENT.md. A worker's completed report means implementation is delivered for verification, not that the plan task is complete. A blocked worker stops and waits.
- Review a completed delivery while other independent workers continue, provided reservations do not overlap.
- Return specific, evidenced corrections to the same worker when practical. Do not restart the task or repeat investigation unnecessarily.
- Allow three attempts total: initial implementation plus at most two corrective attempts. If unresolved, escalate to the orchestrator/user as appropriate and stop that task.
- Before takeover or reassignment, confirm the previous worker stopped, reconcile partial changes and release its reservation. Never create concurrent writers.

## 4. Verify and complete each task
A task is not complete when the worker says it is complete. Only the orchestrator can verify the delivery and mark the plan task complete.

For each delivery:
1. Inspect the actual diff and changed files.
2. Verify completion criteria and exclusions.
3. Check changed artifacts against their normative documents under docs/backend/architecture/artifacts/; read only relevant shared architecture guidance.
4. Check direct contracts/consumers and the affected functional flow to the depth required by the change.
5. Inspect test quality and execution evidence. Re-run only checks that are missing, stale, invalidated or insufficient.
6. Confirm no unapproved files, resources or scope were changed.

If any criterion fails, keep the task's authoritative completion checkbox unchecked and return focused corrections. If all criteria pass, mark it complete and immediately update that checkbox. Subordinate step checkboxes may reflect verified progress but never replace task completion.

Workers never update shared progress. The orchestrator alone writes plan checklists and execution history. Record the result in the history location defined by the owning plan: inline in its index/README or in its linked HISTORY.md. Append one concise event for each completed task and meaningful blocker or reopening, always using the original plan task ID. Use the status terms Completed, Blocked and Reopened. A worker's Completed report is not task completion until the orchestrator verifies it and updates the plan. Do not require a separate HISTORY.md when the plan uses inline history. Use evidence/<task-id>.md only for substantial evidence; link it from history rather than copying it. Do not create per-attempt logs, per-task reports or checkpoint files.

## 5. Integrate and close
After all tasks in the authorized phase are complete:
- Check compatibility between delivered contracts and modules.
- Trace the affected functional flow across integrated changes.
- Run required integration/phase checks not already covered by valid task evidence.
- Check integration regressions and unintended duplicate behavior.
- Do not repeat completed task checks unless integration changes invalidate them.

Close the phase only when every required task is complete, integration criteria pass and approval gates are respected. Update parent indexes only after child completion.

## Verification and recovery
- Scale verification to risk: low — targeted diff and applicable checks; medium — affected contracts, direct consumers and targeted regressions; high — deeper impact and independent review.
- Workers perform implementation and applicable task tests. The orchestrator verifies the real diff, architecture, scope and evidence; do not repeat successful checks without a reason.
- Follow docs/backend/architecture/TESTING_STRATEGY.md. Distinguish baseline failures from regressions. Worker claims alone are not evidence.
- Preserve the owning plan's history, evidence and recovery conventions. Leave unfinished tasks unchecked. On interruption, use resume-plan to reconcile actual changes, reservations, checklist, history and valid evidence.
- Stop at the authorization boundary, an unresolved blocker with no eligible independent task, or user stop. No commits, pushes, merge or deployment without explicit approval.
- Use references/EXECUTION_CHECKLIST.md for complex work or uncertainty. Summarize successful command output; inspect failure details as needed.

## AI Gateway execution gates
- Read apps/backend/AGENTS.md for backend work.
- Enforce locked-version compatibility before adopting APIs. Prefer native Adonis, Lucid, Vine, Japa and Mastra APIs.
- Follow docs/backend/architecture/TESTING_STRATEGY.md and the authorized isolated test environment. Never create/recreate Docker resources, use a developer database or call live providers without authorization.
- Do not introduce repository contracts for testing or connected-project business logic.
- Inspect available agents before delegation. If configured worker profiles are unavailable, use a suitable available worker or serial/direct execution with the reason recorded.
