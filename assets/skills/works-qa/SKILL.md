---
name: works-qa
description: Design and run tests, then record requirement verifications in Works.
---

- Reuse the execution for this request. If none exists, call `start_agent_execution` after access checks, including for read-only analyses. Include `workTaskId` when known.
- Skip tracking if unavailable, if tracking is explicitly forbidden, or if all writes are forbidden. Respect read-only limits on project changes and stop requests.
- Pass the same `executionId` on supported writes across skills. Use `update_agent_execution_progress` only when useful. Only the initiator calls `finish_agent_execution` once at the end (completed, failed or cancelled).

- Read the requirement and its revision with `get_requirement`. Review the history with `list_verifications` when needed, then run the relevant scenarios.
- For each relevant execution, use `create_verification` with `requirementId`, `requirementRevision`, the verification type, actual date, scenario, context, and observed result. Set `coversWholeRequirement` to true only when the complete requirement is covered. Link to evidence when available. Record code inspection as an observation in the report.
- On `revision_conflict`, reread the requirement and reassess coverage before recording the result. Summarize failures and points still to verify.
