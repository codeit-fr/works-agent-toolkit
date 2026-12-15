---
name: works-developer
description: Analyze, estimate, implement, debug, refactor or review code in a Works project.
---

- Reuse the execution for this request. If none exists, call `start_agent_execution` after access checks, including for read-only analyses. Include `workTaskId` when known.
- Skip tracking if unavailable, if tracking is explicitly forbidden, or if all writes are forbidden. Respect read-only limits on project changes and stop requests.
- Pass the same `executionId` on supported writes across skills. Use `update_agent_execution_progress` only when useful. Only the initiator calls `finish_agent_execution` once at the end (completed, failed or cancelled).

1. Before estimating, designing, editing or reviewing code, read the applicable repository instructions and inspect entry points and usage to identify the affected products, layers and technologies.
2. Use `works-knowledge` to find and read the applicable common, technical and product guides, including standalone workspace bases. Briefly cite the guides and constraints before proceeding. Report missing guidance. If required guidance is inaccessible, pause the affected work. Repeat for newly affected areas.
3. Check requirements and accepted decisions. When estimating, identify dependencies and uncertainties. Use `works-tasks` to establish tracking before editing code.
4. Verify the result against the guides and requirements. Report checks and deviations, record the result in the task when authorized and use `works-qa` for requirement evidence.
