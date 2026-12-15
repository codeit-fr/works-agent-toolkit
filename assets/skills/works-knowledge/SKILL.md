---
name: works-knowledge
description: Find, write, or update reusable knowledge entries and guides in Works.
---

- Reuse the execution for this request. If none exists, call `start_agent_execution` after access checks, including for read-only analyses. Include `workTaskId` when known.
- Skip tracking if unavailable, if tracking is explicitly forbidden, or if all writes are forbidden. Respect read-only limits on project changes and stop requests.
- Pass the same `executionId` on supported writes across skills. Use `update_agent_execution_progress` only when useful. Only the initiator calls `finish_agent_execution` once at the end (completed, failed or cancelled).

## Find applicable guidance

- For development, check bases named in repository instructions, shared bases from `list_knowledge_bases` in the configured workspace and linked bases from `list_product_knowledge_bases` for each affected product. Check each base's scope. Always include common practices, relevant technical bases and applicable guide indexes. Follow pagination throughout.
- In each relevant base, use `list_knowledge_entries` with `filter: "state eq 'validated' or (state eq 'draft' and createdByCurrentUser eq true)"`. Review titles, `whenToConsult` and hashtags against the task. Read the full matching guides, including `implementationRules` and examples, before acting. If applicability is unclear or missing, check the content.
- Use partial hashtag matches to discover candidates. For example, append `and (contains(hashtags,'#angular') or contains(hashtags,'#frontend'))` to the parenthesized state filter. Include `#angular-material` when checking Angular work. Also review common and relevant untagged or differently tagged guides. A tag alone never establishes applicability.
- To search across bases, use `search` with `entityType: knowledge_entry` and the relevant `productId` if one applies. To include standalone shared knowledge bases, scope the search to the configured workspace and omit `productId`. Verify the source base. `search` does not filter by state, so shortlist relevant results, read them with `get_knowledge_entry`, and check their `state` and `createdByCurrentUser`.
- Use entries whose state is `validated` as sources. Also use drafts with `createdByCurrentUser: true`: they are the current user's rules awaiting team validation. When you rely on such a draft, say so. Skip other drafts, entries with state `obsolete`, and entries with an unconfirmed state. If no applicable entry is available, tell the user.

## Write and verify

- Choose the shared base for reusable practices or the dedicated base for product-specific knowledge. Prefer updating an existing entry. If you cannot identify a suitable base, ask where to record the knowledge. Use `create_knowledge_entry` or `update_knowledge_entry` with Markdown, separate hashtags, and a status supported by the evidence. Record a new rule that the team has not validated yet as `draft`.
- On creation and update, inspect related entries and reuse consistent tags. Use space-separated, lowercase English hashtags without accents in `hashtags`. Keep relevant domain tags, remove duplicates and use hyphens for compound terms such as `#angular-material`.
- Tag development guides with `#development`, the applicable scope (`#common`, `#frontend`, `#backend`, `#api`), relevant technologies and specific topics. For example: `#development #backend #api #csharp #dotnet #pagination #odata`. Reserve `#common` for cross-cutting practices.
- Before updating, read the full entry with `get_knowledge_entry`. Preserve unrelated fields and status. Read it back after saving to verify the tags, content, guidance and state.
- Cover one specific topic per entry. Start directly with verified facts, applicable rules, and examples that help readers understand or act. State when behavior is planned or awaiting confirmation.
- Remove notes about drafting or importing the entry, references to the work that prompted it, and historical details that do not help with the topic. When migration is the topic, explain its effects, conditions, or steps relevant to the reader.
- For a guide, describe when to use it in `whenToConsult` and put one required rule per line in `implementationRules`. Keep explanations and examples in `content`.
