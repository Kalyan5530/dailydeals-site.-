#!/usr/bin/env bash
# Ping IndexNow (Bing, Yandex, Seznam, Naver...) with URLs that changed.
# Usage: scripts/indexnow.sh <url> [url...]    or    scripts/indexnow.sh --all   (every URL in the sitemap)
set -euo pipefail
HOST="dailydealsworldwide.shop"
KEY="947873dad26fceec8521c106ab3538a4"   # must match public/<KEY>.txt
SITE="https://${HOST}"

if [[ "${1:-}" == "--all" ]]; then
  mapfile -t URLS < <(curl -fsSL "${SITE}/sitemap-0.xml" | grep -o '<loc>[^<]*</loc>' | sed 's#</\?loc>##g')
else
  URLS=("$@")
fi
(( ${#URLS[@]} )) || { echo "No URLs to submit"; exit 0; }

json_urls=$(printf '"%s",' "${URLS[@]}"); json_urls="[${json_urls%,}]"
body=$(printf '{"host":"%s","key":"%s","keyLocation":"%s/%s.txt","urlList":%s}' "$HOST" "$KEY" "$SITE" "$KEY" "$json_urls")

echo "Submitting ${#URLS[@]} URL(s) to IndexNow:"; printf '  %s\n' "${URLS[@]}"
code=$(curl -s -o /tmp/indexnow.out -w '%{http_code}' -X POST https://api.indexnow.org/indexnow \
  -H 'Content-Type: application/json; charset=utf-8' --data "$body")
echo "IndexNow HTTP $code"; cat /tmp/indexnow.out 2>/dev/null || true
# 200 = accepted, 202 = accepted (key validation pending)
[[ "$code" == 200 || "$code" == 202 ]]
