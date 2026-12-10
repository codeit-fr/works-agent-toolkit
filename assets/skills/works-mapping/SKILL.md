---
name: works-mapping
description: Design, review, or reorganize the functional map of a product in Works.
---

- Read the product vision with `get_product`, then read the map with `get_product_cartography` or the relevant branch with `get_context`. Inspect neighboring items before adding one.
- Organize the map into pillars (stable responsibilities), intentions (user goals), and features (capabilities that serve those goals). Use the domain's vocabulary at each level.
- Use the relevant `create_*` or `update_*` operation. To reposition or reorder items, prefer `move_*` operations, which preserve their descendants. Use the map to understand functional scope and the requirements to assess implementation status.
