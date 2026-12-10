---
name: works-requirements
description: Write or revise verifiable functional requirements for a product in Works.
---

- Read the feature and its requirements with `get_context` or `list_requirements` filtered by `featureId`. Reuse the requirement ID when the expected behavior changes.
- Write one affirmative expectation per requirement with a condition and an observable outcome. Separate behaviors that can be tested independently.
- Use `create_requirement`, or read the current record with `get_requirement` before using `update_requirement`. Preserve fields outside the scope of the change. A change to the wording starts a new draft revision. Set the status according to observed progress and use `works-qa` to verify the requirement.
