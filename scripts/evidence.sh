#!/bin/sh
set -eu
cd "$(dirname "$0")/.."

corepack pnpm e2e
mkdir -p evidence
cp web/test-results/refactor-frontend-1.png evidence/refactor-frontend-1.png
cp web/test-results/issue-3.png evidence/issue-3.png
printf 'Evidencia actualizada en evidence/.\n'
