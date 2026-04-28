# Architecture

## Layering
1. Upstream Core Layer (`core/openclaw`)
2. Extension Layer (`extensions/`)
3. Agent Orchestration Layer (`orchestration/`)
4. Runtime/Operations Layer (`runtime/`, `scripts/`, `docs/`)

## Isolation Contract
No direct edits to upstream core for custom functionality. All custom capabilities are overlays.
