# 21clawsnewest

## Mission
21clawsnewest is an upgrade-safe OpenClaw-based platform designed to preserve upstream compatibility while enabling low-cost, browser-assisted, and local-model provider strategies for agent orchestration.

## Architecture Summary
- `core/openclaw`: untouched upstream OpenClaw core.
- `upstream-sources/openclaw-zero-token`: reference-only source for ideas and selective adaptation.
- `extensions/`: isolated extension layer where zero-token/provider/browser capabilities are implemented.
- `orchestration/`: 21-agent command layer containing Oracle, Heads, and Specialists.
- `config/`: model, provider, agent, and system runtime controls.
- `docs/`: continuously updated system memory for handoffs between sessions.

## Upgrade-Safe Boundaries
- OpenClaw in `core/openclaw` is treated as read-only upstream.
- `upstream-sources/openclaw-zero-token` remains a reference source and is not merged into OpenClaw core.
- All integration work must happen in `extensions/` and `orchestration/`.

## Session Discipline
`docs/` must be updated at the end of every significant session to avoid architectural drift and preserve operational continuity.
