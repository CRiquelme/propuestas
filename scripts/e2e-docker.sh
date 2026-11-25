#!/bin/sh
# Corre los e2e de web/ dentro de la imagen oficial de Playwright.
# La versión de la imagen sale de @playwright/test instalado: siempre calzan.
set -eu
cd "$(dirname "$0")/.."
PW_VERSION=$(node -p "require('./web/node_modules/@playwright/test/package.json').version")
IMAGE="mcr.microsoft.com/playwright:v${PW_VERSION}-noble"
mkdir -p evidence
exec docker run --rm --init --ipc=host \
  --user "$(id -u):$(id -g)" \
  -e HOME=/tmp \
  -e CI="${CI:-}" \
  -e NEXT_TELEMETRY_DISABLED=1 \
  -e PATH=/work/web/node_modules/.bin:/usr/local/bin:/usr/bin:/bin \
  -v "$PWD":/work -w /work/web \
  "$IMAGE" playwright test "$@"
