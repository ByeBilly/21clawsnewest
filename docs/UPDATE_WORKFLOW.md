# Update Workflow

## Upstream Sync Flow
1. Pull latest from upstream sources.
2. Diff upstream against extension overlays.
3. Update adapters/configs without touching core.
4. Validate routing and tests.
5. Document changes and migration notes.

This keeps the platform upgrade-safe and auditable.
