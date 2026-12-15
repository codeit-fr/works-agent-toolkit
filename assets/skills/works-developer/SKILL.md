---
name: works-developer
description: Estimate or implement development work scoped in Works, or change code that follows an established behavior.
---

- Reuse the execution for this request. If none exists, call `start_agent_execution` after access checks, including for read-only analyses. Include `workTaskId` when known.
- Skip tracking if unavailable, if tracking is explicitly forbidden, or if all writes are forbidden. Respect read-only limits on project changes and stop requests.
- Pass the same `executionId` on supported writes across skills. Use `update_agent_execution_progress` only when useful. Only the initiator calls `finish_agent_execution` once at the end (completed, failed or cancelled).

- Relate the requested change to the relevant product context. Use `works-tasks` to establish tracking before editing the code. When estimating, identify dependencies and uncertainties that affect the effort.
- Start from the existing entry points and usage. Check the result against the relevant requirements and record it in the task. Use `works-qa` to record evidence against a requirement.
