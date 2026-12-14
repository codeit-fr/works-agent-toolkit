---
name: works-decisions
description: Find, record, or obtain approval for a product or technical decision in Works.
---

- After access checks, start one project run with `start_agent_execution` if available and writes are allowed. Include `workTaskId` when known.
- Reuse the same run across skills for this request. Pass its `executionId` on supported writes. Report progress with `update_agent_execution_progress` only when useful.
- Only the initiating workflow calls `finish_agent_execution` at the end (completed, failed or cancelled). Respect read-only and stop requests.

- Use `list_decisions` and read the relevant decision with `get_decision`. State the choice, reasoning, consequences, and limits. Update the same record when the decision still concerns the same topic.
- Obtain explicit user approval before recording or editing the decision. Discuss open questions with the user. Use `draft` for a proposal the user has approved for recording and `accepted` for an approved choice.
- Use `create_decision` or `update_decision`, preserving fields outside the scope of the change. To accept an existing proposal without editing it, use `accept_decision` after the user explicitly approves the choice.
