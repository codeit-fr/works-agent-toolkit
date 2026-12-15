---
name: works-ux
description: Scope a visible change in Works using a description for familiar flows or an interactive prototype when the interaction or visual design needs validation.
---

- Reuse the execution for this request. If none exists, call `start_agent_execution` after access checks, including for read-only analyses. Include `workTaskId` when known.
- Skip tracking if unavailable, if tracking is explicitly forbidden, or if all writes are forbidden. Respect read-only limits on project changes and stop requests.
- Pass the same `executionId` on supported writes across skills. Use `update_agent_execution_progress` only when useful. Only the initiator calls `finish_agent_execution` once at the end (completed, failed or cancelled).

1. Read the intention and features concerned, or the existing behavior, and make sure the flow covers each feature in scope. Identify a comparable screen, reusable components, and the target application's conventions.
2. When a flow uses established components and interactions, briefly describe the location, components, actions, and relevant states. For example, a tab with an existing table and its usual actions can be scoped in a few lines. If the need and the flow are clear, hand the description to development and then check the result in the application.
3. Prototype when the user requests it or when a new interaction, navigation pattern, or composition needs to be tested before choosing a flow. Use the target application's visual references. Deliver one self-contained `.html` file with inline CSS and JavaScript, sample data, and the states needed for the decision.
4. Walk through the flow in a browser and identify the choices that need validation. Iterate in the same file and obtain explicit approval of the flow and visual design before implementing the parts that required a prototype.
