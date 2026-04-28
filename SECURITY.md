# Security Notes

## Repository Safety Rules
- No secrets in Git history or tracked files.
- No API keys, auth tokens, cookies, or browser sessions in repo.
- Provider authentication must remain local-only.

## Runtime Isolation
- `runtime/` is ignored and intended for ephemeral artifacts.
- Browser/provider session files must stay outside tracked source.

## Browser-Based Provider Risk
Browser-assisted strategies can violate Terms of Service, trigger account actions, and expose session material if mishandled. Treat as high risk and isolate aggressively.

## Usage Posture
21clawsnewest should remain personal/internal until legal and ToS implications are fully reviewed.
