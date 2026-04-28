# CURRENT STATE

## Current Phase
Bootstrap

## What Exists
- Repository initialized with `.gitignore` and architecture-first directory layout.
- Isolation boundaries established between upstream core, source references, extensions, and orchestration.
- Starter documentation, scripts, configs, and adapter skeletons created.

## What Does Not Exist Yet
- No feature implementation.
- No provider runtime integration.
- No orchestration execution logic.
- No extension-to-core wiring.

## Rules for Future Cursor Sessions
- Do not edit `core/openclaw` directly.
- Do not merge `upstream-sources/openclaw-zero-token` into core.
- Implement enhancements in `extensions/` and `orchestration/`.
- Do not commit secrets, cookies, tokens, or active session artifacts.
- Update docs after every meaningful session.

## Next Task
Analyze both cloned repositories and generate `DIFF_REPORT.md`.
