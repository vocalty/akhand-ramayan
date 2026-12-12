#!/usr/bin/env bash
# Local validation — the exact same checks GitHub Actions runs in CI.
# Usage:  bash scripts/validate.sh        (from anywhere; it cds to repo root)
# Exit 0 = all hard checks pass (warnings allowed), 1 = a hard check failed.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

command -v python3 >/dev/null 2>&1 || { echo "FAIL: python3 is required" >&2; exit 1; }
command -v node >/dev/null 2>&1 || { echo "FAIL: node is required (node --check)" >&2; exit 1; }

python3 scripts/validate.py
