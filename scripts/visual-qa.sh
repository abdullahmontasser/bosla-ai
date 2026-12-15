#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
exec node scripts/visual-qa.mjs "${1:-http://localhost:3001}"
