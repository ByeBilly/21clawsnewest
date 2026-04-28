# System Overview

21clawsnewest is structured as an upgrade-safe overlay on top of OpenClaw.

- Core engine: `core/openclaw` (upstream, untouched)
- Extension plane: `extensions/` (providers, adapters, browser/runtime strategy)
- Orchestration plane: `orchestration/` (Oracle, Heads, Specialists)
- Configuration plane: `config/`
- Operational memory: `docs/`

System changes should be tracked through decision records and session handoff notes.
