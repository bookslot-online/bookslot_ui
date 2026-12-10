# Cloudflare / nginx abuse protection (Bookslot)

This is optional **edge hardening**. Application rate limits still apply (`AuthAbuseFilter` in `bookslot_server`). CAPTCHA and “login attempted” emails are **P1** (documented here, not implemented).

**Do not paste Cloudflare Account IDs, API tokens, or Turnstile secrets into git.**

## Current production DNS (grey cloud)

Per [DEPLOY-POKROKOVO-UA.md](./DEPLOY-POKROKOVO-UA.md) step 5.3, Cloudflare is **DNS-only (grey cloud)** for Vercel apex/`www`/`*` and Railway `api`. TLS is issued by Vercel and Railway. Grey cloud **does not** give DDoS L3/L7, WAF, Bot Fight, or Turnstile at the edge.

Orange-cloud (proxied) is **required** for those Cloudflare features. Keep Vercel records grey unless you have a tested plan for wildcard TLS. Orange-cloud is mainly useful on **`api.bookslot.online`** (or your `api.` host).

## Enable orange-cloud on the API (checklist)

No Account ID is required in this repo. In the Cloudflare dashboard for the zone:

1. **DNS → Records** — set **Proxy status** to **Proxied (orange cloud)** for `api` (`api.bookslot.online` → Railway). Leave Vercel ` @ `, `www`, and `*` **DNS only** unless you have verified wildcard + TLS.
2. **SSL/TLS** — Full (strict) once Railway presents a valid certificate for `api.…`. Orange-cloud without Full (strict) can cause certificate loops.
3. **Security → Bots** — enable **Bot Fight Mode** (Free) or Super Bot Fight (paid).
4. **Security → WAF** — rate-limit rules (custom rules or Rate limiting rules, plan-dependent) targeting:
   - `/api/auth/*` (login, MFA, register, verification)
   - `/api/v1/bookslot/public/*` (availability, booking, public reports)
   - multipart / upload paths (portfolio, logo, hero, treatment photos)
5. **Security → DDoS** — L3/L4 is on by default when proxied; enable L7 HTTP DDoS / “I’m Under Attack” only during incidents (it challenges browsers).
6. Confirm Railway still sees the **visitor IP** (next section). If the app starts seeing Cloudflare anycast IPs, orange-cloud is on but `CF-Connecting-IP` is not reaching the JVM.

Suggested WAF starting points (tune after observing 429s): stricter on `POST /api/auth/login` than on `GET` availability; uploads lower than authenticated JSON writes.

## Client IP: nginx / Railway must not trust leftmost XFF

The API keys buckets by client IP (`DeviceUtilsImpl.getClientIpAddress`). **Default** (`app.client-ip.trust-cloudflare-headers=false`) **ignores** `CF-Connecting-IP`, `True-Client-IP`, and `X-Real-IP` because browsers can set them on grey-cloud Railway. Order then is:

1. **Rightmost** hop of `X-Forwarded-For` (not the leftmost client-supplied value)
2. `request.getRemoteAddr()` if XFF is absent

After Cloudflare **orange-cloud** (or nginx that **overwrites** those headers from the connecting peer), set `app.client-ip.trust-cloudflare-headers=true`. Trusted order is then:

1. `CF-Connecting-IP`
2. `True-Client-IP`
3. `X-Real-IP`
4. **Rightmost** hop of `X-Forwarded-For`
5. `request.getRemoteAddr()` if none of the above

Callers can spoof leftmost `X-Forwarded-For` and, on grey-cloud, `CF-Connecting-IP` / `X-Real-IP`. nginx/Railway must set `X-Real-IP` / pass `CF-Connecting-IP` from the **connecting peer** (Cloudflare or the real client), and must **not** copy the first XFF hop into those headers.

When Cloudflare is grey-cloud, leave trust **off**. When orange-cloud is on, enable the flag and trust **only** Cloudflare’s published ranges when taking `CF-Connecting-IP`.

In-memory rate limits are **per JVM**. More than one API replica needs a shared store (Redis) or edge limits do most of the work.

## Suggested nginx (self-hosted or extra reverse proxy)

Refresh Cloudflare CIDRs from [https://www.cloudflare.com/ips/](https://www.cloudflare.com/ips/) — **do not** paste a full list here (it goes stale).

```nginx
# Repeat for every IPv4/IPv6 prefix from https://www.cloudflare.com/ips/
# set_real_ip_from 173.245.48.0/20;
real_ip_header CF-Connecting-IP;
real_ip_recursive on;

limit_req_zone $binary_remote_addr zone=auth:10m rate=12r/m;
limit_req_zone $binary_remote_addr zone=public:10m rate=60r/m;
limit_req_zone $binary_remote_addr zone=uploads:10m rate=15r/m;

client_max_body_size 80m;           # hero/portfolio video cap in the API
client_body_timeout 60s;
proxy_connect_timeout 10s;
proxy_send_timeout 60s;
proxy_read_timeout 60s;

location /api/auth/ {
    limit_req zone=auth burst=24 nodelay;
    proxy_pass http://bookslot_api;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header CF-Connecting-IP $http_cf_connecting_ip;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}

location /api/v1/bookslot/public/ {
    limit_req zone=public burst=40 nodelay;
    proxy_pass http://bookslot_api;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header CF-Connecting-IP $http_cf_connecting_ip;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}

# Uploads (multipart). Tighten if you split location by path.
location ~* /upload {
    limit_req zone=uploads burst=5 nodelay;
    client_max_body_size 80m;
    proxy_pass http://bookslot_api;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header CF-Connecting-IP $http_cf_connecting_ip;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

`$remote_addr` is the Cloudflare edge after `real_ip_header` + `set_real_ip_from`. Do not take the first XFF token as the client.

Railway-only (no nginx): you cannot run these snippets; rely on Cloudflare WAF + app buckets, and confirm Railway forwards `CF-Connecting-IP`.

## Stripe webhooks — never login-ban

`POST /api/v1/stripe/webhook` is skipped by app rate limits. At Cloudflare:

- **Skip / bypass** WAF rate-limit and Bot Fight for `/api/v1/stripe/webhook`, **or**
- Allowlist [Stripe webhook IP ranges](https://docs.stripe.com/ips) for that path.

Do **not** apply login-style bans, JS challenges, or “I’m Under Attack” to this path. Failed deliveries look like billing outages. Signature verification (`Stripe-Signature`) remains the real auth.

## P1 — CAPTCHA (not coded)

After **N** failed logins for the same identifier (reuse existing lock counters), show **Cloudflare Turnstile** on the login form. Server: `siteverify` before accepting the password attempt.

- Feature flag: `app.captcha.enabled` (default **off** until site/secret keys exist in env).
- Do not commit Turnstile keys. Keep grey-cloud or orange-cloud independent of this flag (widget can load from Cloudflare’s script CDN either way).
- Fail closed if `enabled=true` and verify fails or times out.

## P1 — login/reset emails (not coded)

On each login or password-reset **attempt** for an existing account, email the **account owner**:

- Include **IP** and **time** (and coarse geo only if you already have it).
- Cap **N emails per hour** per account (do not spam during a brute-force).
- Copy must **not** reveal whether the password was correct (same wording for success and failure). Unknown emails: send nothing (enumeration).
