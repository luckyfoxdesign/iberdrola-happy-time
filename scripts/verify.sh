#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

bash -n scripts/verify.sh scripts/smoke.sh scripts/update-project-map.sh
docker compose --env-file /dev/null config --quiet
docker compose --env-file /dev/null -f compose.prod.yml config --quiet
docker compose --env-file .env.example -f compose.prod.yml config --quiet
docker compose --env-file /dev/null build astro-dev
docker compose --env-file /dev/null run --rm --no-deps astro-dev npm test
docker compose --env-file /dev/null run --rm --no-deps astro-dev npm run check
docker compose --env-file /dev/null run --rm --no-deps astro-dev npm run build
bash scripts/smoke.sh
echo "OK: landing gates passed"
