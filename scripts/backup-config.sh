#!/usr/bin/env bash
set -euo pipefail

ts=$(date +%Y%m%d-%H%M%S)
out="runtime/tmp/config-backup-${ts}.tar.gz"
mkdir -p runtime/tmp
tar -czf "$out" config

echo "[backup-config] Wrote backup to $out"
