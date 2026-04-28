#!/usr/bin/env bash
set -euo pipefail

echo "[test-providers] Running provider smoke placeholders"
for file in config/providers/*.json; do
  [[ -f "$file" ]] || continue
  echo "[test-providers] found config: $file"
done
