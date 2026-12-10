---
name: works-knowledge
description: Find, write, or update reusable knowledge entries and guides in Works.
---

- When the relevant knowledge base is known, use `list_knowledge_entries` with `filter: "state eq 'validated'"` to filter before reading.
- To search across bases, use `search` with `entityType: knowledge_entry` and the relevant `productId` if one applies. To include standalone shared knowledge bases, scope the search to the configured workspace and omit `productId`. Verify the source base. `search` does not filter by state, so shortlist relevant results, read them with `get_knowledge_entry`, and check their `state`.
- Use only entries whose state is `validated` as sources. Skip entries with state `draft`, `obsolete`, or an unconfirmed state. If no applicable validated entry is available, tell the user.
- When recording knowledge, choose a relevant base from `list_product_knowledge_bases` when a product applies and prefer updating an existing entry. If you cannot identify a suitable base, ask where to record the knowledge. Use `create_knowledge_entry` or `update_knowledge_entry` with Markdown, separate hashtags, and a status supported by the evidence.
- Cover one specific topic per entry. Start directly with verified facts, applicable rules, and examples that help readers understand or act. State when behavior is planned or awaiting confirmation.
- Remove notes about drafting or importing the entry, references to the work that prompted it, and historical details that do not help with the topic. When migration is the topic, explain its effects, conditions, or steps relevant to the reader.
- For a guide, describe when to use it in `whenToConsult` and put one required rule per line in `implementationRules`. Keep explanations and examples in `content`.
