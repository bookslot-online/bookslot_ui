#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
npm run lint
npm test
npm run build
bash scripts/prod-smoke.sh
echo "OK verify"