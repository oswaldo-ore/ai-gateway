---
name: execute-plan
description: Execute authorized plan tasks through bounded delegation, individual acceptance and final integration.
---
# Execute plan

## Authority
- The orchestrator owns scope, scheduling, decisions, acceptance, plan checklists and HISTORY.md.
- /next executes one task. /execute-plan continues only through the explicitly authorized phase or task range.
- Never cross approval gates. Read AGENTS.md if not loaded, the active plan index and only relevant sections. Read history/evidence selectively.
- Record execution scope and mode in the owning index when granted or changed. Preserve unrelated work.
- On interruption, use resume-plan; do not repeat its recovery reads.

## 1. Prepare tasks
1. Select unchecked tasks whose dependencies are satisfied. Use the task ID and title exactly as defined in the active plan; never create execution-only IDs or split a planned task silently. If decomposition is necessary, update and approve the plan first.
2. Identify objective, acceptance criteria, dependencies, affected flow, required checks and exclusions.
3. Check branch and working-tree changes once at entry or when state changes.
4. Delegate implementation first when a suitable worker is available. Otherwise implement directly and follow the same acceptance criteria.
5. Do not start work beyond the authorized scope.

## 2. Delegate safely
- Use at most two implementation workers concurrently. Delegate only independent tasks with disjoint write sets and isolated mutable resources.
- Use configured worker-low for small/mechanical work and straightforward tests; use worker-medium for compatibility, investigation and difficult regressions. Verify model/profile availability; never guess. Reuse a suitable worker. Work serially if only one is available.
- Before every delegation, use the structure in templates/TASK_ASSIGNMENT.md. Keep it concise, but always state task ID, objective, context, exact allowed/prohibited files, dependencies, acceptance, required checks and return format. Do not paste entire standards; name the applicable documents.
- Record active file/resource reservations in the assignment context: task, worker/session, exact write set, resources and release condition. Shared reads are allowed. The orchestrator must not edit reserved files. Workers must request approval before expanding their write set.
- Workers must not spawn workers, change plan scope, edit shared checklists/history, mark tasks complete or accept their own work.
- If no suitable worker is available or delegation is prohibited, state why and implement directly. Do not create a fictitious delegation or report.

## 3. Implement and supervise
- Worker reports completed, blocked or needs-guidance, using the return format in TASK_ASSIGNMENT.md.
- A blocked worker stops and waits. Resolve material decisions before dependent work continues.
- Review a completed task while other independent workers continue, provided their reservations do not overlap.
- Return specific, evidenced corrections to the same worker when practical. Do not restart the task or repeat its investigation unnecessarily.
- Allow three attempts total: initial implementation plus at most two corrective attempts. If still unresolved, escalate to the orchestrator/user as appropriate and stop that task.
- Before takeover or reassignment, confirm the previous worker stopped, reconcile partial changes and release its reservation. Never create concurrent writers.

## 4. Accept each task
A task is not complete when the worker says it is complete. Only the orchestrator accepts it.

For each delivery:
1. Inspect the actual diff and changed files.
2. Verify the task's acceptance criteria and exclusions.
3. Check each changed artifact against its normative document under docs/backend/architecture/artifacts/; read only relevant shared architecture guidance.
4. Check direct contracts/consumers and the affected functional flow to the depth required by the change.
5. Inspect test quality and execution evidence. Re-run only checks that are missing, stale, invalidated or insufficient.
6. Confirm no unapproved files, resources or scope were changed.

If any criterion fails, keep the task unchecked and return focused corrections. If all criteria pass, accept it and immediately update the owning plan checklist and append one concise completion event to its HISTORY.md.

Workers never update shared progress. The orchestrator alone writes plan checklists and history. Append a history event for a meaningful blocker or reopening as well. Use evidence/<task-id>.md only for substantial evidence; link it from history rather than copying it. Do not create per-attempt logs, per-task reports or checkpoint files.

## 5. Integrate and close
After all tasks in the authorized phase are accepted:
- Check compatibility between the delivered contracts and modules.
- Trace the affected functional flow across the integrated changes.
- Run required integration/phase checks not already covered by valid task evidence.
- Check for integration regressions and unintended duplicate behavior.
- Do not repeat accepted task checks unless integration changes invalidate them.

Close the phase only when every required task is checked, integration criteria pass and approval gates are respected. Update parent indexes only after child acceptance.

## Verification and recovery
- Scale verification to risk: low — targeted diff and checks; medium — affected contracts, direct consumers and regressions; high — deeper impact and independent review.
- The worker performs implementation and applicable task tests. The orchestrator verifies the real diff, architecture, scope and evidence; do not repeat successful checks without a reason.
- Follow docs/backend/architecture/TESTING_STRATEGY.md. Distinguish baseline failures from regressions. Worker claims alone are not evidence.
- Preserve existing History, evidence and recovery conventions. Leave unfinished tasks unchecked. On interruption, use resume-plan to reconcile actual changes, reservations, checklist, history and valid evidence.
- Stop at the authorization boundary, an unresolved blocker with no eligible independent task, or user stop. No commits, pushes, merge or deployment without explicit approval.

## AI Gateway gates
- For backend work, read apps/backend/AGENTS.md.
- Enforce locked-version compatibility before adopting APIs. Prefer native Adonis, Lucid, Vine, Japa and Mastra APIs.
- Use the testing skill and authorized isolated test environment. Never create/recreate Docker resources, use a developer database or call live providers without authorization.
- Do not introduce repository contracts for testing or connected-project business logic.
- Inspect available agents before delegation. If configured worker profiles are unavailable, use a suitable available worker or serial/direct execution with the reason recorded.
