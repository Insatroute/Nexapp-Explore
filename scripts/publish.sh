#!/usr/bin/env bash
#
# Build both handbooks and publish them.
#
# The bundle in out/ now holds TWO handbooks — SDWAN Lite at /docs and the Nexapp
# Controller at /controller — served together under /kb.
#
# Usage:
#   KB_HOST=user@host scripts/publish.sh --dry-run   # show what would transfer
#   KB_HOST=user@host scripts/publish.sh             # publish
#   scripts/publish.sh --local                       # build only, no transfer
set -euo pipefail

# NO DEFAULT HOST, deliberately.
#
# This used to default to the SDWAN Lite box. That was safe when the bundle was
# only SDWAN Lite; it stopped being safe the moment the controller handbook
# joined it. `rsync --delete` with a default target means one careless
# `npm run publish` replaces a live handbook with whatever happens to be in out/
# — and today SDWAN Lite's half is three placeholder pages, so the accident
# would be silent and total. An explicit target is cheap; that mistake is not.
HOST="${KB_HOST:-}"
REMOTE_DIR="${KB_REMOTE_DIR:-~/kb}"
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"

DRY=""
LOCAL_ONLY=0
ALLOW_PARTIAL=0
ONLY_BUILT=0
for arg in "$@"; do
  case "$arg" in
    --dry-run)       DRY="--dry-run" ;;
    --local)         LOCAL_ONLY=1 ;;
    --allow-partial) ALLOW_PARTIAL=1 ;;
    # Replace only the handbooks this build produced; leave every other one on the
    # target as it is. For a server that holds some of the sources (scripts/refresh.sh).
    --only-built)    ONLY_BUILT=1 ;;
    *) echo "unknown option: $arg" >&2; exit 2 ;;
  esac
done

say() { printf '\n=== %s ===\n' "$1"; }

say "1/3 build"
# `build` regenerates both handbooks, checks every internal link and exports.
# A handbook whose inputs are missing is skipped rather than failing the build,
# which is exactly why step 2 exists.
npm run --silent build
# compressed copies for nginx gzip_static / brotli_static (scripts/secure/nginx-kb.conf); PRECOMPRESS=0 to skip
[[ "${PRECOMPRESS:-1}" == "1" ]] && bash scripts/secure/precompress.sh out

say "2/3 what is in the bundle"
# A handbook that was not built has no directory at all; with pipefail, find's failure
# there used to end the script silently, so count only what exists.
pages() { if [[ -d "$1" ]]; then find "$1" -name index.html | wc -l | tr -d ' '; else echo 0; fi; }
DOCS=$(pages out/docs)
CTRL=$(pages out/controller)
SSE=$(pages out/sse)
TQ=$(pages out/trustiq)
R5G=$(pages out/5g-router)
TOTAL=$(find out -name index.html | wc -l | tr -d ' ')
printf '  SDWAN Lite  /docs        %4s pages\n' "$DOCS"
printf '  Controller  /controller  %4s pages\n' "$CTRL"
printf '  Nexapp SSE  /sse         %4s pages\n' "$SSE"
printf '  TrustIQ     /trustiq     %4s pages\n' "$TQ"
printf '  5G Router   /5g-router   %4s pages\n' "$R5G"
printf '  total                    %4s pages (%s)\n' "$TOTAL" "$(du -sh out | cut -f1)"

# A handbook that generated almost nothing means its source was not available,
# not that it shrank. Publishing that over a live one with --delete destroys it.
THIN=""
[[ "$DOCS" -lt 5 ]] && THIN="SDWAN Lite (/docs)"
[[ "$CTRL" -lt 5 ]] && THIN="${THIN:+$THIN and }Nexapp Controller (/controller)"
[[ "$SSE" -lt 5 ]] && THIN="${THIN:+$THIN and }Nexapp SSE (/sse)"
[[ "${TRUSTIQ_SKIP:-}" != "1" && "$TQ" -lt 5 ]] && THIN="${THIN:+$THIN and }Nexapp TrustIQ (/trustiq)"
[[ "$R5G" -lt 5 ]] && THIN="${THIN:+$THIN and }Nexapp 5G Router (/5g-router)"
if [[ -n "$THIN" && "$ALLOW_PARTIAL" != "1" && "$ONLY_BUILT" != "1" ]]; then
  echo
  echo "  REFUSING TO PUBLISH: $THIN generated almost nothing." >&2
  echo "  Its source repo is probably missing, so the build skipped it — publishing" >&2
  echo "  now would replace a live handbook with placeholders." >&2
  echo >&2
  echo "  Fix the inputs, or pass --allow-partial if this is really what you want." >&2
  exit 1
fi

if [[ "$LOCAL_ONLY" == "1" ]]; then
  say "done (local only — nothing transferred)"
  exit 0
fi

if [[ -z "$HOST" ]]; then
  echo
  echo "  KB_HOST is not set, so there is nowhere to publish to." >&2
  echo "      KB_HOST=user@host scripts/publish.sh --dry-run" >&2
  echo "  Use --local to build without transferring." >&2
  exit 2
fi

# KB_HOST=local publishes into KB_REMOTE_DIR on this machine (the knowledge-base server
# building its own manuals); anything else is an ssh destination.
if [[ "$HOST" == "local" ]]; then DEST="${REMOTE_DIR}"; mkdir -p "$DEST"; else DEST="${HOST}:${REMOTE_DIR}"; fi

if [[ "$ONLY_BUILT" == "1" ]]; then
  # Each handbook that came out whole replaces its own directory (with --delete, so a
  # removed screen's page goes too). A thin one is not touched. The shared assets
  # (_next, fonts, images, search index, Markdown twins) are merged WITHOUT --delete:
  # the handbooks left alone still reference their own script chunks.
  say "3/3 publish the handbooks this build produced to ${DEST}"
  BUILT=""
  [[ "$DOCS" -ge 5 ]] && BUILT+=" docs"
  [[ "$CTRL" -ge 5 ]] && BUILT+=" controller"
  [[ "$SSE" -ge 5 ]] && BUILT+=" sse"
  [[ "$TQ" -ge 5 ]] && BUILT+=" trustiq"
  [[ "$R5G" -ge 5 ]] && BUILT+=" 5g-router"
  [[ -n "$BUILT" ]] || { echo "  nothing came out whole; nothing published" >&2; exit 1; }
  for hb in $BUILT; do
    rsync -az --delete ${DRY:+$DRY} "out/$hb/" "${DEST}/$hb/"
    # Its own Markdown twins and pictures go with it, so a removed page's go too.
    for own in "md/$hb" "img/$hb"; do
      [[ -d "out/$own" ]] && rsync -az --delete ${DRY:+$DRY} "out/$own/" "${DEST}/$own/"
    done
    echo "  replaced /$hb"
  done
  # The shared assets are merged. The search index covers every handbook, so one built
  # without the others would drop them from search: it is copied only when all were built.
  SKIP_SEARCH=""
  [[ "$BUILT" == " docs controller sse trustiq 5g-router" ]] || { SKIP_SEARCH="--exclude=/api/search"; echo "  search index kept as it is (not every handbook was built)"; }
  rsync -az ${DRY:+$DRY} --exclude=/docs/ --exclude=/controller/ --exclude=/sse/ --exclude=/trustiq/ --exclude=/5g-router/ $SKIP_SEARCH out/ "${DEST}/"
  echo "  merged the shared assets"
else
  say "3/3 publish to ${DEST}"
  # --delete so a page removed from the console disappears from the published site
  # too; a stale page is worse than a missing one, because it still reads as current.
  # Trailing slash on the source copies the CONTENTS of out/, not the directory.
  rsync -az --delete ${DRY:+$DRY} --info=stats1 out/ "${DEST}/"
fi

if [[ -n "$DRY" ]]; then
  say "dry run — nothing was written"
else
  say "published"
  echo "nginx reads the directory per request — no restart needed."
fi
