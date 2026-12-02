#!/usr/bin/env bash
# Tests scripts/publish.sh against a fake build and a fake live site (the build itself is
# stubbed): a partial build is refused without --only-built; with it, only the handbooks
# this build produced are replaced and the shared assets are merged.
#
#   bash scripts/test-publish.sh
set -u
SRC="${1:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
T="$(mktemp -d)"
pass=0
fail=0
ok() { echo "PASS  $1"; pass=$((pass + 1)); }
bad() { echo "FAIL  $1"; fail=$((fail + 1)); }

mkdir -p "$T/app/scripts" "$T/bin"
tr -d '\r' < "$SRC/scripts/publish.sh" > "$T/app/scripts/publish.sh" # a Windows checkout has CRLF
printf '#!/bin/sh\nexit 0\n' > "$T/bin/npm"
chmod +x "$T/bin/npm"
# This build produced only SSE (6 pages) and a new script chunk.
for p in a b c d e f; do
  mkdir -p "$T/app/out/sse/$p"
  echo new > "$T/app/out/sse/$p/index.html"
done
mkdir -p "$T/app/out/_next"
echo new > "$T/app/out/_next/new.js"
# The live site holds all three handbooks, an SSE page since removed, and the old chunk.
mkdir -p "$T/site/docs/x" "$T/site/controller/y" "$T/site/sse/gone" "$T/site/_next"
echo old > "$T/site/docs/x/index.html"
echo old > "$T/site/controller/y/index.html"
echo old > "$T/site/sse/gone/index.html"
echo old > "$T/site/_next/old.js"

(cd "$T/app" && PATH="$T/bin:$PATH" bash scripts/publish.sh > "$T/full.log" 2>&1)
rc=$?
[ "$rc" = 1 ] && grep -q 'REFUSING TO PUBLISH' "$T/full.log" &&
  ok "a partial build is still refused without --only-built" || bad "refusal (rc=$rc): $(tail -3 "$T/full.log")"

(cd "$T/app" && PATH="$T/bin:$PATH" KB_HOST=local KB_REMOTE_DIR="$T/site" bash scripts/publish.sh --only-built > "$T/only.log" 2>&1)
rc=$?
[ "$rc" = 0 ] && ok "--only-built publishes (rc 0)" || bad "--only-built rc=$rc: $(tail -3 "$T/only.log")"
[ -f "$T/site/sse/a/index.html" ] && [ ! -e "$T/site/sse/gone" ] &&
  ok "the built handbook is replaced, and a removed page goes" || bad "sse not replaced"
[ "$(cat "$T/site/docs/x/index.html")" = old ] && [ "$(cat "$T/site/controller/y/index.html")" = old ] &&
  ok "handbooks this build did not produce are left as they were" || bad "other handbooks touched"
[ -f "$T/site/_next/old.js" ] && [ -f "$T/site/_next/new.js" ] &&
  ok "shared assets merged: the old chunk stays, the new one arrives" || bad "_next merge"

rm -rf "$T"
echo "---- $pass passed, $fail failed"
[ "$fail" = 0 ]
