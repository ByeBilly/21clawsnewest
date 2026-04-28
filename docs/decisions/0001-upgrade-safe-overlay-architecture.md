# ADR 0001: Upgrade-Safe Overlay Architecture

## Status
Accepted

## Context
We need OpenClaw compatibility while enabling custom low-cost provider behavior and multi-agent orchestration.

## Decision
Use an overlay architecture:
- Keep `core/openclaw` pristine.
- Keep references in `upstream-sources/`.
- Build customizations in `extensions/` and `orchestration/`.

## Consequences
- Easier upstream updates.
- Better separation of concerns.
- Requires disciplined adapter boundaries and documentation.
