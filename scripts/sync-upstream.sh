#!/usr/bin/env bash
set -euo pipefail

echo "[sync-upstream] Starting upstream sync check"
if [[ -d "core/openclaw/.git" ]]; then
  git -C core/openclaw remote -v | sed 's#://[^@]*@#://***@#g' || true
  echo "[sync-upstream] OpenClaw repo detected"
else
  echo "[sync-upstream] core/openclaw is missing a git repo"
fi
