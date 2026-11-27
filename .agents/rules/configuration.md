---
trigger: always_on
description: Instruct AI agents to prioritize AST constants over comments or docstrings for configuration and models.
---

# Configuration & Dependency Rule

Never rely on comments or docstrings to determine active model providers, API versions, or configuration keys.
Always check the actual assigned constants (e.g., `HEAVY_MODEL`, `FAST_MODEL`, `.env`, or config objects) in the AST for source of truth.
