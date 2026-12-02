#!/usr/bin/env bash
#
# Keep the Nexapp SSE handbook current, with nobody having to remember to.
#
# Run from cron on the knowledge-base host (the one server that holds every handbook):
#
#   */30 * * * * cd /path/to/Nexapp-Explore && bash scripts/refresh-sse.sh >> refresh-sse.log 2>&1
#
# Each run:
#   1. pulls this repo and the Nexapp SSE checkout (NXS_SRC), fast-forward only;
#   2. re-reads the running console, read-only, when its sign-in is configured, so a
#      screen's "?" text, tabs and columns follow every release; a failed read keeps the
#      last good capture rather than publishing gaps;
#   3. stops there when neither the source nor the capture changed;
#   4. otherwise regenerates and hands over to scripts/publish.sh, which builds every
#      handbook, checks every link, and refuses to publish one that came out nearly empty.
#
# Settings (environment, or the file named by KB_SSE_ENV, mode 600, never committed):
#   NXS_SRC                 the Nexapp SSE checkout (Nexapp_SSE.v1); default ../Nexapp-SSE
#   KB_SSE_URL              the console's sign-in, ends in /sse        (optional: re-read the console)
#   KB_SSE_USER             a read-only administrator
#   KB_SSE_PASSWORD_FILE    a file holding only its password, mode 600
#   KB_SSE_ORG              the organisation to read the screens in
#   KB_HOST, KB_REMOTE_DIR  where publish.sh copies the site; unset: build only (--local)
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"
[[ -n "${KB_SSE_ENV:-}" && -f "$KB_SSE_ENV" ]] && set -a && . "$KB_SSE_ENV" && set +a
export NXS_SRC="${NXS_SRC:-$APP_DIR/../Nexapp-SSE}"

say() { printf '%s  %s\n' "$(date -u +%FT%TZ)" "$1"; }

# Two runs at once would race on content/ and out/.
exec 9>"$APP_DIR/.refresh-sse.lock"
flock -n 9 || { say "another refresh is running; skipped"; exit 0; }

STATE="$APP_DIR/.refresh-sse.state"
before="$(cat "$STATE" 2>/dev/null || true)"

say "pull"
git pull -q --ff-only || say "this repo could not fast-forward; building what is here"
git -C "$NXS_SRC" pull -q --ff-only || say "the Nexapp SSE checkout could not fast-forward; using what is here"

if [[ -n "${KB_SSE_URL:-}" && -n "${KB_SSE_USER:-}" && -f "${KB_SSE_PASSWORD_FILE:-/nonexistent}" ]]; then
  say "read the console"
  cp nexapp-sse/console-manifest.json nexapp-sse/.console-manifest.last.json 2>/dev/null || true
  if ! KB_SSE_PASSWORD="$(cat "$KB_SSE_PASSWORD_FILE")" npm run --silent sse:capture > .refresh-sse-capture.log 2>&1; then
    say "console read failed (see .refresh-sse-capture.log); keeping the last good capture"
    cp nexapp-sse/.console-manifest.last.json nexapp-sse/console-manifest.json 2>/dev/null || true
  fi
else
  say "console sign-in not configured; using the committed capture"
fi

# What the handbook is made of: the source revision and the capture.
now="$(git -C "$NXS_SRC" rev-parse HEAD 2>/dev/null || echo none) $(sha256sum nexapp-sse/console-manifest.json | cut -c1-16)"
if [[ "$now" == "$before" && -d out/sse ]]; then
  say "nothing changed since the last publish ($now); done"
  exit 0
fi

say "regenerate and publish ($now)"
if [[ -n "${KB_HOST:-}" ]]; then
  bash scripts/publish.sh
else
  bash scripts/publish.sh --local
fi
echo "$now" > "$STATE"
say "done"
