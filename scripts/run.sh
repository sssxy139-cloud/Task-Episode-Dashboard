#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

ELECTRON=""
for candidate in "$ROOT/node_modules/.bin/electron" "$ROOT/../node_modules/.bin/electron"; do
  if [[ -x "$candidate" ]]; then
    ELECTRON="$candidate"
    break
  fi
done

if [[ -z "$ELECTRON" ]]; then
  echo "缺少 electron，请先在项目目录运行 npm install。" >&2
  exit 1
fi

unset ELECTRON_RUN_AS_NODE
exec "$ELECTRON" "$ROOT" "$@"
