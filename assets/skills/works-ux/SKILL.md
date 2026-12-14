---
name: works-ux
description: Scope a visible change in Works using a description for familiar flows or an interactive prototype when the interaction or visual design needs validation.
---

- After access checks, start one project run with `start_agent_execution` if available and writes are allowed. Include `workTaskId` when known.
- Reuse the same run across skills for this request. Pass its `executionId` on supported writes. Report progress with `update_agent_execution_progress` only when useful.
- Only the initiating workflow calls `finish_agent_execution` at the end (completed, failed or cancelled). Respect read-only and stop requests.

1. Read the intention and features concerned, or the existing behavior, and make sure the flow covers each feature in scope. Identify a comparable screen, reusable components, and the target application's conventions.
2. When a flow uses established components and interactions, briefly describe the location, components, actions, and relevant states. For example, a tab with an existing table and its usual actions can be scoped in a few lines. If the need and the flow are clear, hand the description to development and then check the result in the application.
3. Prototype when the user requests it or when a new interaction, navigation pattern, or composition needs to be tested before choosing a flow. Use the target application's visual references. Deliver one self-contained `.html` file with inline CSS and JavaScript, sample data, and the states needed for the decision.
4. Walk through the flow in a browser and identify the choices that need validation. Iterate in the same file and obtain explicit approval of the flow and visual design before implementing the parts that required a prototype.
