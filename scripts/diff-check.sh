#!/usr/bin/env bash
set -euo pipefail

echo "[diff-check] Comparing upstream references"
if [[ -d "core/openclaw" && -d "upstream-sources/openclaw-zero-token" ]]; then
  diff -qr core/openclaw upstream-sources/openclaw-zero-token || true
else
  echo "[diff-check] required source folders not present"
fi
