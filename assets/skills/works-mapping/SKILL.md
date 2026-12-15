---
name: works-mapping
description: Define the vision, or design, review, or reorganize the functional map of a product in Works.
---

- Reuse the execution for this request. If none exists, call `start_agent_execution` after access checks, including for read-only analyses. Include `workTaskId` when known.
- Skip tracking if unavailable, if tracking is explicitly forbidden, or if all writes are forbidden. Respect read-only limits on project changes and stop requests.
- Pass the same `executionId` on supported writes across skills. Use `update_agent_execution_progress` only when useful. Only the initiator calls `finish_agent_execution` once at the end (completed, failed or cancelled).

- Read the product vision with `get_product`, then read the map with `get_product_cartography` or the relevant branch with `get_context`. Inspect neighboring items before adding one.
- The vision states why the product exists and the value it brings to users. If it answers "how", it is too detailed. If no vision exists, build it from the discovery inputs the user provides and record it with `set_product_vision` once the user approves it.
- Keep every level independent of interface and technical choices:
  - Pillar: what the product must enable to fulfill the vision, phrased "Enable…" in the product's language ("Permettre de…" in French). It holds only the intentions within its own responsibility; it may rely on another pillar's intentions without containing them. Its label states the responsibility without listing intentions.
  - Intention: what the user seeks to accomplish, under exactly one pillar. A means such as "use a timer" is not an intention: trace it back to the goal it serves.
  - Feature: a capability that serves one intention; an intention can have several. Screen actions such as "click Start" or "open a dialog" are not features.
- Give every intention at least one feature, even when the feature restates the intention, so the map stays exhaustive for UX and requirements.
- Use the domain's vocabulary at each level. The map describes capabilities, not a delivery plan: mapping a feature does not commit to building it.
- Use the relevant `create_*` or `update_*` operation. To reposition or reorder items, prefer `move_*` operations, which preserve their descendants. Use the map to understand functional scope and the requirements to assess implementation status.
