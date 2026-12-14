---
name: works-product-owner
description: Scope a new capability or a change in expected behavior in Works, including through a new access channel.
---

- After access checks, start one project run with `start_agent_execution` if available and writes are allowed. Include `workTaskId` when known.
- Reuse the same run across skills for this request. Pass its `executionId` on supported writes. Report progress with `update_agent_execution_progress` only when useful.
- Only the initiating workflow calls `finish_agent_execution` at the end (completed, failed or cancelled). Respect read-only and stop requests.

1. Read the vision, map, and relevant context in Works to understand what is already defined. Place the request in the map: when the user describes a solution, trace it back to the intention it serves, then determine whether it is a new feature of an existing intention, a new intention, or a new pillar.
2. Ask the user the necessary questions until the user goal, scope, and expected outcome are clear. Summarize the agreed scope and expected behavior. Omit options dropped during discussion. If an explicit decision needs to be recorded, use `works-decisions`. While an answer could change the scope, pause any map changes and creation of development tasks.
3. Once the scope is clear, use `works-mapping`, `works-requirements`, or `works-decisions` as needed.
4. Before development, agree with the user on priorities and the increment to deliver, such as an MVP. Do not derive development from every mapped feature. Use `works-tasks` if the user requests implementation or explicitly asks for a task.
