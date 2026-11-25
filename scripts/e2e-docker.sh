#!/bin/sh
# Corre los e2e de web/ dentro de la imagen oficial de Playwright.
# La versión de la imagen sale de @playwright/test instalado: siempre calzan.
set -eu
cd "$(dirname "$0")/.."
PW_VERSION=$(node -p "require('./web/node_modules/@playwright/test/package.json').version")
IMAGE="mcr.microsoft.com/playwright:v${PW_VERSION}-noble"
mkdir -p evidence
API_PROJECT=propuestas-issue1-e2e
docker compose -p "$API_PROJECT" -f compose.yaml -f compose.e2e.yaml up -d --build api
trap 'docker compose -p "$API_PROJECT" -f compose.yaml -f compose.e2e.yaml down --remove-orphans >/dev/null' EXIT

attempt=0
while [ "$attempt" -lt 30 ]; do
  if docker compose -p "$API_PROJECT" -f compose.yaml -f compose.e2e.yaml exec -T api php -r '$response = @file_get_contents("http://127.0.0.1:8000/api/health"); exit($response === false ? 1 : 0);' >/dev/null 2>&1; then
    break
  fi
  attempt=$((attempt + 1))
  sleep 1
done

if [ "$attempt" -eq 30 ]; then
  echo "API did not become ready for Playwright." >&2
  exit 1
fi

docker run --rm --init --ipc=host \
  --network "${API_PROJECT}_default" \
  --user "$(id -u):$(id -g)" \
  -e HOME=/tmp \
  -e CI="${CI:-}" \
  -e NEXT_TELEMETRY_DISABLED=1 \
  -e NEXT_PUBLIC_API_URL=http://api:8000 \
  -e API_INTERNAL_URL=http://api:8000 \
  -e PATH=/work/web/node_modules/.bin:/usr/local/bin:/usr/bin:/bin \
  -v "$PWD":/work -w /work/web \
  "$IMAGE" playwright test "$@"
