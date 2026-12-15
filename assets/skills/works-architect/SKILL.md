---
name: works-architect
description: Define the architecture of a new application, choose its technical components, or review which contracts to reuse in an existing application.
---

- Reuse the execution for this request. If none exists, call `start_agent_execution` after access checks, including for read-only analyses. Include `workTaskId` when known.
- Skip tracking if unavailable, if tracking is explicitly forbidden, or if all writes are forbidden. Respect read-only limits on project changes and stop requests.
- Pass the same `executionId` on supported writes across skills. Use `update_agent_execution_progress` only when useful. Only the initiator calls `finish_agent_execution` once at the end (completed, failed or cancelled).

## New application

1. Start with the requested technologies and requirements. Find the organization's getting-started guides through `works-knowledge`, including standalone shared bases in the target workspace. If needed, find the architecture knowledge base with `list_knowledge_bases` and list its usable entries through `works-knowledge`.
2. Consult the usable guides, as defined in `works-knowledge`, in the linked knowledge bases, requirements, and accepted decisions for the target product when one exists. Identify applicable conventions and architecture options from the guides and the target product's decisions. When the product has a functional map, use its pillars as a starting point for module boundaries.
3. Ask the questions that determine which options from the guides apply. Use answers already provided. Once the choices are confirmed, read the full guides for the foundation and selected options. Flag anything still needed for implementation.

## Existing application

1. Identify the relevant technologies and contracts in the repository. Consult relevant shared knowledge bases first, then the dedicated base. Use `list_product_knowledge_bases` to find linked bases and `list_knowledge_bases` to understand their scope. Find and read the guides with `works-knowledge`. If linked bases are missing or insufficient, search the workspace's shared guides and check whether they apply to the product. If there is no dedicated product base, consult the repository and available decisions as well.
2. Compare the change with accepted conventions and decisions. If existing contracts and mechanisms cover the change, identify which ones to reuse. Ask any questions that could affect interfaces, data, permissions, or operations. If the answer still determines the design, wait before starting development.

## Development handoff

Provide confirmed choices, applicable constraints, references to relevant entries, implementation order, expected checks, and open points. Use `works-decisions` to record an architectural decision. Use `works-knowledge` when durable knowledge is missing or has changed. Record reusable practices in the appropriate shared base and product-specific details in the dedicated product base.
