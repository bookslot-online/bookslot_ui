#!/usr/bin/env bash
set -euo pipefail

API="${API:-http://localhost:9999}"
WEB="${WEB:-http://localhost:3000}"
HOST_LABEL="${HOST_LABEL:-oksananails}"

echo "== api readiness (bookslot public) =="
curl -sf "${API}/api/v1/bookslot/public/workspaces/by-host/${HOST_LABEL}" | head -c 200
echo ""

echo "== workspace by host (demo ${HOST_LABEL}) =="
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

echo "== web platform landing =="
landing="$(mktemp)"
trap 'rm -f "$landing"' EXIT
code=$(curl -sS -o "$landing" -w "%{http_code}" "${WEB}/")
echo "GET / -> ${code}"
if [ "$code" != "200" ]; then
  echo "FAIL: GET / must succeed (expected 200)"
  exit 1
fi

if ! grep -qiE 'onboarding|create a site|створити сайт|bookslot' "$landing"; then
  echo "FAIL: GET / HTML is not SaaS landing (expected create site / onboarding / bookslot)"
  exit 1
fi

# Demo subdomain URL in a secondary CTA is fine; Oksana must not be the platform hero.
if grep -qiE '<h1[^>]*>[^<]*oksana' "$landing"; then
  echo "FAIL: GET / presents Oksana as platform hero (apex must be SaaS landing)"
  exit 1
fi

echo "== web admin redirect (unauth) =="
code=$(curl -s -o /dev/null -w "%{http_code}" "${WEB}/admin/calendar")
echo "GET /admin/calendar -> ${code} (expect 307/302 to login)"

echo "OK smoke"
