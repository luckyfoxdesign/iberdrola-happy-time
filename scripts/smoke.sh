#!/usr/bin/env bash
# Smoke of the production image: health, page content, and a missing route.
set -euo pipefail
cd "$(dirname "$0")/.."

image=iberdrola-happy-time:smoke
name="iberdrola-happy-time-smoke-$$"
cleanup() { docker rm -f "$name" >/dev/null 2>&1 || true; }
trap cleanup EXIT

docker build -f docker-files/Dockerfile.prod -t "$image" .
docker run -d --name "$name" --read-only \
  --tmpfs /tmp:rw,noexec,nosuid,size=64m,uid=101,gid=101 \
  --cap-drop ALL --security-opt no-new-privileges:true "$image" >/dev/null

get() { docker exec "$name" wget -q -O - "http://127.0.0.1:8080$1"; }

for _ in $(seq 1 30); do
  if get /healthz >/dev/null 2>&1; then break; fi
  sleep 1
done
get /healthz | grep -qx ok

page="$(get /)"
grep -F '<title>Iberdrola' <<<"$page" >/dev/null
grep -F '<h1>' <<<"$page" >/dev/null

if response="$(docker exec "$name" wget -S -O /dev/null http://127.0.0.1:8080/smoke-missing-page 2>&1)"; then
  echo 'FAIL: unknown route unexpectedly succeeded' >&2
  exit 1
fi
grep -F 'HTTP/1.1 404' <<<"$response" >/dev/null

echo 'OK: production image health, page content, and missing route passed'
