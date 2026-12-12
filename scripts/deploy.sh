#!/bin/sh
# Ramayan PWA — one-command deploy (Mac / Linux)
# Usage: from the project root, run:  ./scripts/deploy.sh
#   or run it from scripts/ — it finds the project root itself.
# First time only, run:          npx wrangler login
# (see docs/DEPLOY.md for the full steps)
set -e
cd "$(dirname "$0")/.."
npx wrangler deploy
