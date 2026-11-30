#!/bin/sh
# Corre los e2e de web/ dentro de la imagen oficial de Playwright.
# La versión de la imagen sale de @playwright/test instalado: siempre calzan.
set -eu
LOCK=/tmp/propuestas-e2e.lock
case $(readlink /proc/self/fd/9 2>/dev/null || true) in
  $LOCK) ;;
  *) exec 9>$LOCK; flock 9 ;;
esac
cd "$(dirname "$0")/.."
if [ -f ./.env ]; then set -a; . ./.env; set +a; else set -a; . ./.env.example; set +a; fi
: "${E2E_ORIGIN:?Falta E2E_ORIGIN en .env}"
: "${API_ORIGIN:?Falta API_ORIGIN en .env}"
: "${API_INTERNAL_ORIGIN:?Falta API_INTERNAL_ORIGIN en .env}"
PW_VERSION=$(node -p "require('./web/node_modules/@playwright/test/package.json').version")
IMAGE="mcr.microsoft.com/playwright:v${PW_VERSION}-noble"
WORKTREE_NAME=$(basename $PWD | tr A-Z a-z | tr -c A-Za-z0-9_- -)
API_PROJECT=${WORKTREE_NAME}-e2e
docker compose -p "$API_PROJECT" -f compose.yaml -f compose.e2e.yaml up -d --build api
cleanup() {
  if ! docker compose -p "$API_PROJECT" -f compose.yaml -f compose.e2e.yaml down --remove-orphans >/dev/null 2>&1; then
    docker compose -p "$API_PROJECT" -f compose.yaml -f compose.e2e.yaml down --remove-orphans >/dev/null 2>&1
  fi
}
trap cleanup EXIT

attempt=0
while [ "$attempt" -lt 30 ]; do
  if docker compose -p "$API_PROJECT" -f compose.yaml -f compose.e2e.yaml exec -e API_ORIGIN="$API_ORIGIN" -T api php -r '$parts = parse_url(getenv("API_ORIGIN")); $port = is_array($parts) && isset($parts["port"]) ? (int) $parts["port"] : 80; $response = @file_get_contents("http://127.0.0.1:".$port."/api/health"); exit($response === false ? 1 : 0);' >/dev/null 2>&1; then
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
  -e NEXT_PUBLIC_API_URL= \
  -e API_ORIGIN="$API_ORIGIN" \
  -e API_INTERNAL_URL="$API_INTERNAL_ORIGIN" \
  -e PATH=/work/web/node_modules/.bin:/usr/local/bin:/usr/bin:/bin \
  -v "$PWD":/work -w /work/web \
  "$IMAGE" playwright test "$@"
