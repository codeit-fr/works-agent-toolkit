---
name: works-developer
description: Estimate or implement development work scoped in Works, or change code that follows an established behavior.
---

- After access checks, start one project run with `start_agent_execution` if available and writes are allowed. Include `workTaskId` when known.
- Reuse the same run across skills for this request. Pass its `executionId` on supported writes. Report progress with `update_agent_execution_progress` only when useful.
- Only the initiating workflow calls `finish_agent_execution` at the end (completed, failed or cancelled). Respect read-only and stop requests.

- Relate the requested change to the relevant product context. Use `works-tasks` to establish tracking before editing the code. When estimating, identify dependencies and uncertainties that affect the effort.
- Start from the existing entry points and usage. Check the result against the relevant requirements and record it in the task. Use `works-qa` to record evidence against a requirement.
