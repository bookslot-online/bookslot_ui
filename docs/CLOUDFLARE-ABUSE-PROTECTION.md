# Cloudflare / nginx abuse protection (Bookslot)

This is optional **edge hardening**. Application rate limits still apply (`AuthAbuseFilter` in `bookslot_server`: **PAID_SEND** 5/min, **PAID_AI** 3/min, plus hourly caps: email 5/hour mailbox + 8/hour IP, SMS 5/hour IP, Gemini 8/hour user + 20/hour IP). Those app-side buckets are independent of the Cloudflare table below.

**Turnstile** is implemented in the app behind `app.captcha.enabled` (default **off** until Railway `CAPTCHA_SECRET` and Vercel `NEXT_PUBLIC_TURNSTILE_SITE_KEY` are set). Owner **login/reset notice emails** are **not coded**.

**Do not paste Cloudflare Account IDs, API tokens, or Turnstile secrets into git.**

## Why grey cloud did not stop OTP mail

Production DNS for Vercel `@` / `www` / `*` stays **DNS-only (grey cloud)**. **`api` is already orange-cloud (proxied)** in ops. Grey cloud answers DNS only: traffic never hits Cloudflare’s proxy.

Grey cloud **does not** run:

- Bot Fight Mode
- WAF / rate-limiting rules
- L7 DDoS / “I’m Under Attack”
- Turnstile at the edge

That is why Resend OTP abuse (and similar paid sends) reached Railway and the app without Cloudflare blocking it. Orange-cloud (proxied) on **`api`** is required for those features.

Do **not** orange-cloud Vercel apex, `www`, or wildcard `*` (wildcard TLS on Vercel breaks).

## JWT / XSS

The access JWT still lives in **localStorage** (`auth_token`) and a non-httpOnly `at` cookie (Bearer + cross-subdomain + client-side JWT claims). XSS can still steal it. **TTL is 10 hours** (`JWT_TTL_SECONDS` / `app.jwt.access-ttl-seconds` default **36000**; UI cookie `Max-Age=36000`) so salon owners are not forced to re-login every 2 hours. An httpOnly cookie is deferred for that API shape. CSP is not tightened (`unsafe-inline` / `unsafe-eval` remain for Maps).

## Do this now

Click path in [dash.cloudflare.com](https://dash.cloudflare.com) for the Bookslot zone. No Account ID belongs in this repo.

1. **DNS → Records** — open the **`api`** record → **Proxy status** → **Proxied** (orange cloud). Leave `@`, `www`, and `*` **DNS only**.
2. **SSL/TLS → Overview** — encryption mode **Full (strict)**. Railway must already present a valid certificate for `api.…`. Orange-cloud without Full (strict) can cause certificate loops.
3. **Security → Bots** — **Bot Fight Mode** **On** (Free plan). Super Bot Fight is paid-only.
4. **Security → WAF → Rate limiting rules** (and **Custom rules** for Managed Challenge). Match **POST** only. **Characteristics:** IP. **Period:** 10 seconds. **Requests:** 2. Edge numbers below are what the dashboard uses; they are **not** the app-side 5/min and 3/min buckets.

   **Managed Challenge** on the paid POSTs. **Do not** put Managed Challenge on `/api/auth/login` (rate-limit login only).

| Rule | Expression (Cloudflare) | Limit | Action |
|---|---|---|---|
| otp-email | `(http.request.method eq "POST" and http.request.uri.path eq "/api/auth/email-verification/send")` | 2 POST / 10s / IP | Managed Challenge |
| otp-phone | `(http.request.method eq "POST" and http.request.uri.path eq "/api/auth/phone-verification/send")` | 2 POST / 10s / IP | Managed Challenge |
| password-reset | `(http.request.method eq "POST" and http.request.uri.path eq "/api/auth/password-reset/request")` | 2 POST / 10s / IP | Managed Challenge |
| mfa-send | `(http.request.method eq "POST" and http.request.uri.path in {"/api/v1/mfa/email/send" "/api/v1/mfa/sms/send"})` | 2 POST / 10s / IP | Managed Challenge |
| otp-mfa-resend | `(http.request.method eq "POST" and http.request.uri.path eq "/api/auth/mfa/resend")` | 2 POST / 10s / IP | Managed Challenge |
| gemini | `(http.request.method eq "POST" and ((http.request.uri.path contains "/translations/locale") or (http.request.uri.path contains "/translations/run")))` | 2 POST / 10s / IP | Managed Challenge |
| auth-login | `(http.request.method eq "POST" and http.request.uri.path eq "/api/auth/login")` | 2 POST / 10s / IP | Rate limit only — **no** Managed Challenge |

These sit in front of the same paid paths the app already buckets (`PAID_SEND` 5/min, `PAID_AI` 3/min). App hourly limits (mailbox, IP, Gemini user) still apply behind the edge.

5. **WAF skip (First)** — Custom rule **Skip**, order **First**, when `http.request.uri.path eq "/api/v1/stripe/webhook"`. Skip **rate limiting**, **Managed Challenge** / custom WAF, and **Super Bot Fight**. Do **not** JS-challenge or Managed-challenge Stripe webhooks.
6. **Railway + client IP** — `api` is **already** orange-cloud in ops; **`APP_CLIENT_IP_TRUST_CLOUDFLARE_HEADERS=true`** is already set. Confirm API requests still carry **`CF-Connecting-IP`** (the visitor, not a Cloudflare anycast IP). Do not turn the trust flag off.

   Property class: `ClientIpProperties` (`@ConfigurationProperties(prefix = "app.client-ip")`, field `trustCloudflareHeaders`, default **false**).

   | Where | Key |
   |---|---|
   | YAML | `app.client-ip.trust-cloudflare-headers: true` |
   | Spring env (Railway) | `APP_CLIENT_IP_TRUST_CLOUDFLARE_HEADERS=true` |

   Do **not** set `CLIENT_IP_TRUST_CLOUDFLARE_HEADERS` — Spring does not bind that name. Leave the flag **false** only if `api` were grey-cloud again (clients can spoof `CF-Connecting-IP`).
7. Do **not** orange-cloud Vercel `@`, `www`, or `*`.

**Security → DDoS:** L3/L4 is on by default when proxied. Enable L7 HTTP DDoS / “I’m Under Attack” only during incidents (it challenges browsers). Never apply it to `/api/v1/stripe/webhook`.

## Client IP: nginx / Railway must not trust leftmost XFF

The API keys buckets by client IP (`DeviceUtilsImpl.getClientIpAddress`). **Default** (`app.client-ip.trust-cloudflare-headers=false`) **ignores** `CF-Connecting-IP`, `True-Client-IP`, and `X-Real-IP` because browsers can set them on grey-cloud Railway. Order then is:

1. **Rightmost** hop of `X-Forwarded-For` (not the leftmost client-supplied value)
2. `request.getRemoteAddr()` if XFF is absent

After Cloudflare **orange-cloud** (or nginx that **overwrites** those headers from the connecting peer), set `APP_CLIENT_IP_TRUST_CLOUDFLARE_HEADERS=true`. Trusted order is then:

1. `CF-Connecting-IP`
2. `True-Client-IP`
3. `X-Real-IP`
4. **Rightmost** hop of `X-Forwarded-For`
5. `request.getRemoteAddr()` if none of the above

Callers can spoof leftmost `X-Forwarded-For` and, on grey-cloud, `CF-Connecting-IP` / `X-Real-IP`. nginx/Railway must set `X-Real-IP` / pass `CF-Connecting-IP` from the **connecting peer** (Cloudflare or the real client), and must **not** copy the first XFF hop into those headers.

When Cloudflare is grey-cloud, leave trust **off**. When orange-cloud is on, enable the flag and trust **only** Cloudflare’s published ranges when taking `CF-Connecting-IP`.

One Railway API replica is enough. Auth/hourly counters use Redis (`REDIS_URL`) so a second replica would share them. Redis fail-closed on those buckets is stricter than booking/session cache.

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

- **Skip (First)** rate limiting, Managed Challenge, and Super Bot Fight for `/api/v1/stripe/webhook`, **or**
- Allowlist [Stripe webhook IP ranges](https://docs.stripe.com/ips) for that path.

Do **not** apply login-style bans, JS challenges, Managed Challenge, or “I’m Under Attack” to this path. Failed deliveries look like billing outages. Signature verification (`Stripe-Signature`) remains the real auth.

## Turnstile (coded, flag default off)

After **N** failed logins for the same identifier (`app.captcha.failed-attempts-before-challenge`, default 3), the login form can show **Cloudflare Turnstile**. Server: `siteverify` before accepting the password attempt.

- Feature flag: `app.captcha.enabled` / `CAPTCHA_ENABLED` (default **off** until site/secret keys exist in env).
- Existing widget site key (public): `NEXT_PUBLIC_TURNSTILE_SITE_KEY=0x4AAAAAAG5VZKueL_nlhK-p`. Do not create a replacement widget. Do not commit or paste the secret.
- Railway: `CAPTCHA_ENABLED=true`, `CAPTCHA_SECRET` (from the dashboard **Show** / copy — into Railway only), `CAPTCHA_HOSTNAMES=bookslot.online,www.bookslot.online` (production must **not** include `localhost` or `127.0.0.1`).
- Siteverify requires `success === true`, action `login`, and a hostname on that allowlist. Fail closed on timeout or mismatch.
- Widget hostname list in Cloudflare may include localhost for local tests. The **production API allowlist** still must not.
- Cloudflare WAF **must not** Managed-challenge `/api/auth/login` (app Turnstile is the login CAPTCHA path).

## P1 — login/reset emails (not coded)

On each login or password-reset **attempt** for an existing account, email the **account owner**:

- Include **IP** and **time** (and coarse geo only if you already have it).
- Cap **N emails per hour** per account (do not spam during a brute-force).
- Copy must **not** reveal whether the password was correct (same wording for success and failure). Unknown emails: send nothing (enumeration).
