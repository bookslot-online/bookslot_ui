#!/usr/bin/env bash
set -euo pipefail

API="${API:-http://localhost:9999}"
WEB="${WEB:-http://localhost:3000}"
HOST_LABEL="${HOST_LABEL:-oksananails}"

echo "== api readiness (bookslot public) =="
curl -sf "${API}/api/v1/bookslot/public/workspaces/by-host/${HOST_LABEL}" | head -c 200
echo ""

echo "== workspace by host =="
curl -sf "${API}/api/v1/bookslot/public/workspaces/by-host/${HOST_LABEL}" | head -c 300
echo ""

WS_ID=$(curl -sf "${API}/api/v1/bookslot/public/workspaces/by-host/${HOST_LABEL}" | sed -n 's/.*"id":"\([^"]*\)".*/\1/p' | head -1)
if [ -z "$WS_ID" ]; then
  echo "FAIL: could not resolve workspace id"
  exit 1
fi

echo "== storefront (workspaceId=${WS_ID}) =="
curl -sf "${API}/api/v1/bookslot/public/storefront?workspaceId=${WS_ID}" | head -c 400
echo ""

echo "== web platform =="
code=$(curl -s -o /dev/null -w "%{http_code}" "${WEB}/")
echo "GET / -> ${code}"

echo "== web admin redirect (unauth) =="
code=$(curl -s -o /dev/null -w "%{http_code}" "${WEB}/admin/calendar")
echo "GET /admin/calendar -> ${code} (expect 307/302 to login)"

echo "OK smoke"