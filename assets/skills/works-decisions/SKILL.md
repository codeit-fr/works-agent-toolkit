---
name: works-decisions
description: Find, record, or obtain approval for a product or technical decision in Works.
---

- Reuse the execution for this request. If none exists, call `start_agent_execution` after access checks, including for read-only analyses. Include `workTaskId` when known.
- Skip tracking if unavailable, if tracking is explicitly forbidden, or if all writes are forbidden. Respect read-only limits on project changes and stop requests.
- Pass the same `executionId` on supported writes across skills. Use `update_agent_execution_progress` only when useful. Only the initiator calls `finish_agent_execution` once at the end (completed, failed or cancelled).

- Use `list_decisions` and read the relevant decision with `get_decision`. State the choice, reasoning, consequences, and limits. Update the same record when the decision still concerns the same topic.
- Obtain explicit user approval before recording or editing the decision. Discuss open questions with the user. Use `draft` for a proposal the user has approved for recording and `accepted` for an approved choice.
- Use `create_decision` or `update_decision`, preserving fields outside the scope of the change. To accept an existing proposal without editing it, use `accept_decision` after the user explicitly approves the choice.
