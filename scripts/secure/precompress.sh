#!/usr/bin/env bash
# Compressed copies of every text file of the published site, next to the original (index.html → index.html.gz, and .br when
# brotli is installed), so nginx sends them as they are (gzip_static / brotli_static in nginx-kb.conf): a page arrives at about
# a quarter of its size without the server compressing on every request (owner, 3 Dec: "high performance").
# Usage: scripts/secure/precompress.sh [directory, default out]
set -euo pipefail
DIR="${1:-out}"
[[ -d "$DIR" ]] || { echo "no $DIR to compress" >&2; exit 1; }
BR=0; command -v brotli >/dev/null && BR=1
n=0
while IFS= read -r -d '' f; do
  gzip -9 -k -f -n "$f"
  [[ "$BR" == 1 ]] && brotli -q 11 -k -f "$f"
  n=$((n + 1))
done < <(find "$DIR" -type f \( -name '*.html' -o -name '*.js' -o -name '*.css' -o -name '*.json' -o -name '*.txt' -o -name '*.md' -o -name '*.xml' -o -name '*.svg' -o -path '*/api/search' \) -size +1k -print0)
echo "compressed $n files in $DIR (gzip$([[ "$BR" == 1 ]] && echo ' and brotli'))"
