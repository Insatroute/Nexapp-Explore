#!/usr/bin/env bash
#
# Runs a TypeScript script with Node.js 22 or newer, which these scripts need
# (--experimental-strip-types). Uses `node` from PATH when it is new enough,
# otherwise Node 22 from nvm, otherwise explains how to install it.
#
#   bash scripts/run-ts.sh scripts/kb-platform.ts list
set -euo pipefail

NEED=22
major() { "$1" -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0; }

NODE_BIN="$(command -v node || true)"
if [[ -z "$NODE_BIN" || "$(major "$NODE_BIN")" -lt "$NEED" ]]; then
  NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
  if [[ -s "$NVM_DIR/nvm.sh" ]]; then
    # shellcheck disable=SC1091
    . "$NVM_DIR/nvm.sh" --no-use
    CANDIDATE="$(nvm which "$NEED" 2>/dev/null || true)"
    if [[ -n "$CANDIDATE" && -x "$CANDIDATE" ]]; then NODE_BIN="$CANDIDATE"; fi
  fi
fi

if [[ -z "$NODE_BIN" || "$(major "$NODE_BIN")" -lt "$NEED" ]]; then
  echo "This command needs Node.js $NEED or newer (found: $(node --version 2>/dev/null || echo none))." >&2
  echo "Install it with nvm:  nvm install $NEED" >&2
  exit 1
fi

exec "$NODE_BIN" --experimental-strip-types --no-warnings "$@"
