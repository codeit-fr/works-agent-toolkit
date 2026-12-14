---
name: works-qa
description: Design and run tests, then record requirement verifications in Works.
---

- After access checks, start one project run with `start_agent_execution` if available and writes are allowed. Include `workTaskId` when known.
- Reuse the same run across skills for this request. Pass its `executionId` on supported writes. Report progress with `update_agent_execution_progress` only when useful.
- Only the initiating workflow calls `finish_agent_execution` at the end (completed, failed or cancelled). Respect read-only and stop requests.

- Read the requirement and its revision with `get_requirement`. Review the history with `list_verifications` when needed, then run the relevant scenarios.
- For each relevant execution, use `create_verification` with `requirementId`, `requirementRevision`, the verification type, actual date, scenario, context, and observed result. Set `coversWholeRequirement` to true only when the complete requirement is covered. Link to evidence when available. Record code inspection as an observation in the report.
- On `revision_conflict`, reread the requirement and reassess coverage before recording the result. Summarize failures and points still to verify.
