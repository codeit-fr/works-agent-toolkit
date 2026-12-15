---
name: works-requirements
description: Write or revise verifiable functional requirements for a product in Works.
---

- Reuse the execution for this request. If none exists, call `start_agent_execution` after access checks, including for read-only analyses. Include `workTaskId` when known.
- Skip tracking if unavailable, if tracking is explicitly forbidden, or if all writes are forbidden. Respect read-only limits on project changes and stop requests.
- Pass the same `executionId` on supported writes across skills. Use `update_agent_execution_progress` only when useful. Only the initiator calls `finish_agent_execution` once at the end (completed, failed or cancelled).

- Read the feature and its requirements with `get_context` or `list_requirements` filtered by `featureId`. Reuse the requirement ID when the expected behavior changes. Attach each requirement to the feature it details; if no feature fits, use `works-mapping` first.
- Write one concise, precise requirement per coherent product behavior. State the expected action, applicable conditions, and observable outcome. Keep required and optional fields and relevant validation rules for the same action together, even when they need separate test scenarios. Use separate requirements for distinct behaviors.
- State expected behavior affirmatively. When the user drops an item, remove it from the wording or withdraw the whole requirement if it only covered that item. If the user agrees on a replacement, describe the replacement behavior. Use negative wording only for an explicit, verifiable constraint that would lose meaning if phrased affirmatively.
- Use `create_requirement`, or read the current record with `get_requirement` before using `update_requirement`. Preserve fields outside the scope of the change. A change to the wording starts a new draft revision. Set the status according to observed progress and use `works-qa` to verify the requirement.
