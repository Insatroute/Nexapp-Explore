#!/usr/bin/env bash
# Keep the knowledge base current by itself (owner, 2 Dec: "all user manuals should be auto updated if any code changes").
#
# Run every few minutes on the machine that publishes the KB (scripts/systemd/nexapp-kb-update.timer does it every 10 minutes).
# Each run:
#   1. fast-forwards this repository and the Nexapp TrustIQ console source beside it (TRUSTIQ_REPO);
#   2. stops quietly when neither has a new commit since the last good publish;
#   3. retakes every TrustIQ screenshot from a demo console when Chromium or Chrome is installed (SHOTS=0 to skip);
#   4. builds every handbook from the new code (the TrustIQ export fails on an outdated task guide, so a broken manual is never
#      published) and publishes with scripts/publish.sh (KB_HOST and KB_REMOTE_DIR as for a manual publish);
#   5. records what it published, so the next run knows.
# Only one run at a time; a failed run publishes nothing and is retried on the next tick. Logs go to the journal (systemd).
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TQ="${TRUSTIQ_REPO:-$HERE/../Nexapp-TrustIQ-NAC}"
STATE="${XDG_STATE_HOME:-$HOME/.local/state}/nexapp-kb"; mkdir -p "$STATE"
FORCE=0; [[ "${1:-}" == "--force" ]] && FORCE=1

exec 9>"$STATE/lock"
flock -n 9 || { echo "another update is running"; exit 0; }

say() { printf '%s  %s\n' "$(date -u +%FT%TZ)" "$*"; }
pull() { if [[ -d "$1/.git" ]]; then
  if [[ -n "$(git -C "$1" status --porcelain --untracked-files=no)" ]]; then say "$1 has local changes: used as it is"; else git -C "$1" pull --ff-only --quiet; fi; fi; }

pull "$HERE"
[[ -d "$TQ" ]] && pull "$TQ"
NOW="$(git -C "$HERE" rev-parse HEAD) $( [[ -d "$TQ/.git" ]] && git -C "$TQ" rev-parse HEAD || echo none)"
LAST="$(cat "$STATE/published" 2>/dev/null || true)"
if [[ "$NOW" == "$LAST" && "$FORCE" != 1 ]]; then exit 0; fi
say "new code ($NOW): rebuilding the knowledge base"

cd "$HERE"
npm ci --no-audit --no-fund --silent

# screenshots from the console's demo data, when a browser is available here
CHROME="$(command -v chromium || command -v chromium-browser || command -v google-chrome || true)"
if [[ "${SHOTS:-1}" == 1 && -n "$CHROME" && -f "$TQ/tools/manual-shots.js" ]]; then
  say "retaking the TrustIQ screenshots"
  ( cd "$TQ" && python3 build.py >/dev/null )
  PORT=18092; CDP=19333; TMP="$(mktemp -d)"
  ( cd "$TQ" && node serve.js "$PORT" --data-dir "$TMP/data" >"$TMP/serve.log" 2>&1 ) & SERVE=$!
  "$CHROME" --headless=new --remote-debugging-port="$CDP" --no-first-run --no-default-browser-check --user-data-dir="$TMP/chrome" about:blank >"$TMP/chrome.log" 2>&1 & BROWSER=$!
  trap 'kill $SERVE $BROWSER 2>/dev/null || true; rm -rf "$TMP"' EXIT
  for _ in $(seq 60); do curl -sf "http://127.0.0.1:$PORT/healthz" >/dev/null && curl -sf "http://127.0.0.1:$CDP/json/version" >/dev/null && break; sleep 1; done
  node "$TQ/tools/manual-shots.js" --out "$HERE/public/img/trustiq" --url "http://127.0.0.1:$PORT/" --cdp "$CDP"
  kill "$SERVE" "$BROWSER" 2>/dev/null || true
else
  say "screenshots kept as they are (no Chromium or Chrome here, or SHOTS=0)"
fi

# build and publish; the console checkout is already current, so the build does not pull it again
TRUSTIQ_NO_PULL=1 bash scripts/publish.sh ${PUBLISH_ARGS:-}
echo "$NOW" > "$STATE/published"
say "published"
