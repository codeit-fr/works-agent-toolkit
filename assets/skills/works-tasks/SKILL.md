---
name: works-tasks
description: Find, create, estimate, or track a development task in the configured Works project.
---

- Reuse the execution for this request. If none exists, call `start_agent_execution` after access checks, including for read-only analyses. Include `workTaskId` when known.
- Skip tracking if unavailable, if tracking is explicitly forbidden, or if all writes are forbidden. Respect read-only limits on project changes and stop requests.
- Pass the same `executionId` on supported writes across skills. Use `update_agent_execution_progress` only when useful. Only the initiator calls `finish_agent_execution` once at the end (completed, failed or cancelled).

Create a task by default only when the request involves development to be carried out. Record analysis, scoping, mapping, requirements, knowledge, decisions, and verification in their respective places. Create a task for those activities only if the user explicitly asks for one. When a request includes development and other work, scope the task to the development.

1. If a task ID is provided, read the record with `get_work_task`. Otherwise search with `list_work_tasks` and paginate as needed. Compare objectives, including those of closed tasks. Follow the reuse rule in `AGENTS.md`.
2. If a new task is needed, use `create_work_task`. Write an outcome-focused title and briefly describe scope and relevant references. A task delivers an increment of one or more features; link the requirements it implements with `link_work_task_requirement`. The work package is optional. If explicitly selecting a type or status, read `list_task_types` or `list_task_states`. Enter an estimate when requested and supported.
3. If this run has no task yet, link its primary task when supported. Set `attachToExecution: true` on `create_work_task` or call `attach_agent_execution_task` for an existing task.
4. Update the record with the actual outcome, relevant checks, and any discrepancies. Use `update_work_task_state` when only the status changes. Before calling `update_work_task`, reread the task and include the fields to keep, because omitted nullable fields are cleared.
5. If the outcome of task creation is uncertain, search for the task before retrying. Report the ID of the task used.
