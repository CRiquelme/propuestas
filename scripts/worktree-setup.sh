#!/bin/sh
set -eu

if [ "$#" -lt 1 ]; then
    echo "Usage: $0 <worktree-path>" >&2
    exit 2
fi

WT="$1"
if [ ! -d "$WT" ]; then
    echo "Worktree path not found: $WT" >&2
    exit 1
fi

HERD="$HOME/.config/herd-lite/bin"
export PATH="$HERD:$PATH"

corepack pnpm --dir "$WT/web" install --frozen-lockfile --prefer-offline

"$HERD/composer" --working-dir="$WT/api" install --no-interaction --prefer-dist

if [ -z "${APP_KEY:-}" ]; then
    if [ -f "$WT/api/.env" ]; then
        key=$(grep -E '^APP_KEY=' "$WT/api/.env" | head -n 1 | cut -d= -f2-)
        if [ -n "$key" ]; then
            APP_KEY="$key"
            export APP_KEY
        fi
    fi
fi

if [ -z "${APP_KEY:-}" ]; then
    generated=$("$HERD/php" "$WT/api/artisan" key:generate --show 2>/dev/null || true)
    if [ -n "$generated" ]; then
        APP_KEY="$generated"
        export APP_KEY
    fi
fi

if [ ! -f "$WT/api/.env" ]; then
    echo "APP_KEY is kept in memory only; no .env was created."
fi

echo "APP_KEY status: ${APP_KEY:+set}${APP_KEY:-unset}"
