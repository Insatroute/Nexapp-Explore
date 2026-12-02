#!/usr/bin/env bash
#
# Keep every user manual on this server current: SDWAN Lite (/kb/docs), the Nexapp
# Controller (/kb/controller) and Nexapp SSE (/kb/sse). Nobody has to remember to.
#
# It runs three ways, all on the knowledge-base server (the one server that holds every
# handbook):
#   - after each Nexapp SSE release: deploy-release.sh starts the hook
#     /opt/nexapp/kb/refresh-hook, which runs this, so the manual is re-read from the
#     console the moment the release is healthy;
#   - from cron, as the safety net for every other change (a source push, a missed hook):
#       */15 * * * * cd /path/to/Nexapp-Explore && KB_ENV=/etc/nexapp-kb/kb.env bash scripts/refresh.sh >> refresh.log 2>&1
#   - by hand.
# (On every push, CI in Nexapp-Explore (sse-manual.yml) also regenerates and checks the
#  SSE manual, so a change that would break it fails on the day it is made.)
#
# Each run:
#   1. pulls this repository and every source checkout that exists here, fast-forward only;
#   2. re-reads the running SSE console (read-only: it refuses any request that could
#      change something) when its sign-in is configured; a failed read keeps the last
#      good capture rather than publishing gaps;
#   3. stops when no source and no capture changed since the last publish;
#   4. otherwise hands over to scripts/publish.sh, which regenerates and builds every
#      handbook, checks every link, and refuses to publish one that came out nearly empty.
#
# Settings (environment, or the file named by KB_ENV, mode 600, never committed):
#   NXS_SRC                 Nexapp SSE checkout (Nexapp_SSE.v1); default ../Nexapp-SSE
#   NXC_SRC                 nexapp-controller-new-ui checkout; default ../nexapp-controller-new-ui
#   KB_SDWAN_SRC            SDWAN Lite (nexapp-rms2) checkout, when this server has one
#   KB_SSE_URL              the SSE console's sign-in, ends in /sse    (optional: re-read it)
#   KB_SSE_USER             a read-only administrator
#   KB_SSE_PASSWORD_FILE    a file holding only its password, mode 600
#   KB_SSE_ORG              the organisation to read the screens in
#   KB_HOST, KB_REMOTE_DIR  where publish.sh copies the site; unset: build here only
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"
ENV_FILE="${KB_ENV:-${KB_SSE_ENV:-}}"
[[ -n "$ENV_FILE" && -f "$ENV_FILE" ]] && set -a && . "$ENV_FILE" && set +a
export NXS_SRC="${NXS_SRC:-$APP_DIR/../Nexapp-SSE}"
export NXC_SRC="${NXC_SRC:-$APP_DIR/../nexapp-controller-new-ui}"
WHY="${1:-timer}"

say() { printf '%s  %s\n' "$(date -u +%FT%TZ)" "$1"; }

# Two runs at once (the deploy hook and the timer) would race on content/ and out/.
# Its own state lives in .kb-refresh/ (ignored by a .gitignore of its own).
mkdir -p "$APP_DIR/.kb-refresh" && echo '*' > "$APP_DIR/.kb-refresh/.gitignore"
exec 9>"$APP_DIR/.kb-refresh/lock"
flock -n 9 || { say "another refresh is running; skipped ($WHY)"; exit 0; }

STATE="$APP_DIR/.kb-refresh/state"
before="$(cat "$STATE" 2>/dev/null || true)"

say "refresh ($WHY): pull"
# The console captures are re-read below; last run's copies must not block the pull.
git checkout -q -- nexapp-sse/console-manifest.json 2>/dev/null || true
git checkout -q -- nexapp-sse/console-manifest.sse.json 2>/dev/null || true
git pull -q --ff-only || say "this repository could not fast-forward; building what is here"

# What every handbook is made of: each source checkout's commit, and the SSE capture.
now=""
for pair in "sse:$NXS_SRC" "controller:$NXC_SRC" "sdwan-lite:${KB_SDWAN_SRC:-}"; do
  name="${pair%%:*}"; dir="${pair#*:}"
  if [[ -n "$dir" && ( -d "$dir/.git" || -f "$dir/.git" ) ]]; then
    git -C "$dir" pull -q --ff-only || say "$name: could not fast-forward; using what is here"
    now+="$name=$(git -C "$dir" rev-parse --short HEAD) "
  else
    now+="$name=absent "
  fi
done

if [[ -n "${KB_SSE_URL:-}" && -n "${KB_SSE_USER:-}" && -f "${KB_SSE_PASSWORD_FILE:-/nonexistent}" ]]; then
  say "read the SSE console"
  cp nexapp-sse/console-manifest.json nexapp-sse/.console-manifest.last.json 2>/dev/null || true
  if ! KB_SSE_PASSWORD="$(cat "$KB_SSE_PASSWORD_FILE")" npm run --silent sse:capture > .kb-refresh/capture.log 2>&1; then
    say "console read failed (see .kb-refresh/capture.log); keeping the last good capture"
    cp nexapp-sse/.console-manifest.last.json nexapp-sse/console-manifest.json 2>/dev/null || true
  fi
else
  say "SSE console sign-in not configured; using the committed capture"
fi
now+="capture=$(sha256sum nexapp-sse/console-manifest.json | cut -c1-16) explore=$(git rev-parse --short HEAD)"

if [[ "$now" == "$before" && -d out ]]; then
  say "nothing changed since the last publish ($now); done"
  exit 0
fi

say "regenerate and publish ($now)"
# --only-built: this server may hold only some of the sources; a handbook it cannot
# build stays as it is on the site, never replaced by placeholders.
if [[ -n "${KB_HOST:-}" ]]; then
  bash scripts/publish.sh --only-built
else
  bash scripts/publish.sh --local --only-built
fi
echo "$now" > "$STATE"
say "done"
