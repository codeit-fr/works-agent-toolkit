---
name: works-product-owner
description: Scope a new capability or a change in expected behavior in Works, including through a new access channel.
---

- Reuse the execution for this request. If none exists, call `start_agent_execution` after access checks, including for read-only analyses. Include `workTaskId` when known.
- Skip tracking if unavailable, if tracking is explicitly forbidden, or if all writes are forbidden. Respect read-only limits on project changes and stop requests.
- Pass the same `executionId` on supported writes across skills. Use `update_agent_execution_progress` only when useful. Only the initiator calls `finish_agent_execution` once at the end (completed, failed or cancelled).

1. Read the vision, map, and relevant context in Works to understand what is already defined. Place the request in the map: when the user describes a solution, trace it back to the intention it serves, then determine whether it is a new feature of an existing intention, a new intention, or a new pillar.
2. Ask the user the necessary questions until the user goal, scope, and expected outcome are clear. Summarize the agreed scope and expected behavior. Omit options dropped during discussion. If an explicit decision needs to be recorded, use `works-decisions`. While an answer could change the scope, pause any map changes and creation of development tasks.
3. Once the scope is clear, use `works-mapping`, `works-requirements`, or `works-decisions` as needed.
4. Before development, agree with the user on priorities and the increment to deliver, such as an MVP. Do not derive development from every mapped feature. Use `works-tasks` if the user requests implementation or explicitly asks for a task.
