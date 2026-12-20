# Cost-endpoint abuse protection

**Date:** 2026-12-20  
**Repos:** `bookslot_server` (code), `bookslot_ui` (Cloudflare runbook)

## Problem

Public OTP (`POST /api/auth/email-verification/send`) is being used as a free mail cannon (Resend). Translation (`Gemini`) and SMS (`Twilio`) have the same shape: a caller can spend **our** money by hitting an HTTP endpoint. Cloudflare is DNS-only (grey cloud), so WAF/Bot Fight never see the traffic.

## Goal

Every endpoint that spends money (email, SMS, Gemini) must fail closed under flood: **per-IP minute cap at the filter**, **per-identity hourly cap in the service**, plus **identity hardening** so Gmail dots/`+tags` and email-to-SMS domains cannot bypass caps. Document the Cloudflare orange-cloud + WAF steps a human must click (cannot be done from git).

## Cost map (in scope)

| Spend | Path | Anon? | App today |
|---|---|---|---|
| Resend OTP | `POST /api/auth/email-verification/send` | yes (REGISTER / COMPLETE_ACCOUNT) | 15s cooldown, 20/hour **per email**, 40 auth POST/min/IP |
| Resend reset | `POST /api/auth/password-reset/request` | yes | hourly per existing email; 400 not 429 |
| Resend MFA enroll | `POST /api/v1/mfa/email/send` | JWT | 120 writes/min |
| Twilio OTP | `POST /api/auth/phone-verification/send` | yes (REGISTER) | 60s cooldown, 5/hour **per phone** |
| Twilio MFA | `POST /api/v1/mfa/sms/send` | JWT | 120 writes/min |
| Gemini | `POST .../translations/locale` and `.../translations/run` | JWT | 120 writes/min, **no** hourly Gemini cap |

Out of scope (already gated or not a spend vector to tighten here): Stripe webhook (skip), booking notify (needs a real reservation), R2 uploads (already 15/min multipart), Google Maps (browser key + referrer).

## Design

### 1. Filter buckets (`AuthAbuseFilter`)

Add two buckets, classified **before** AUTH_POST / AUTH_WRITE:

- **PAID_SEND** (default **5 POST/min/IP**):  
  `/api/auth/email-verification/send`, `/api/auth/phone-verification/send`, `/api/auth/password-reset/request`, `/api/v1/mfa/email/send`, `/api/v1/mfa/sms/send`
- **PAID_AI** (default **3 POST/min/IP**):  
  path ends with `/translations/locale` or `/translations/run` under `/api/v1/bookslot/`

Error codes: PAID_SEND on `/api/auth/**` → `AUTH_RATE_LIMITED`; PAID_SEND on `/api/v1/mfa/**` and PAID_AI → `RATE_LIMITED`. Same 429 JSON as today.

Config on `AppRateLimitProperties`: `maxPaidSendsPerMinute=5`, `maxPaidAiPostsPerMinute=3`.

Keep login 12, other auth POST 40, etc.

### 2. Email identity + hourly IP

Canonicalize before uniqueness, cooldown, and hourly email cap:

- trim + lowercase
- strip `+tag` in local part
- if domain is `gmail.com` or `googlemail.com`: strip dots in local part, force domain `gmail.com`

Reject (400 `IllegalArgumentException`, no send) domains used for email-to-SMS / disposable, including at least: `tmomail.net`, `txt.att.net`, `vtext.com`, `vmobl.com`, `sms.mycricket.com`, `messaging.sprintpcs.com`, `email.uscc.net`, `mms.att.net`, `myvzw.com`, `mailinator.com`, `guerrillamail.com`, `sharklasers.com`, `tempmail.com`, `10minutemail.com`, `yopmail.com`.

Lower default `maxSendPerHour` from **20 → 5**. Add `maxSendPerIpPerHour=8` via public `KeyedHourlyRateLimiter` in `security.ratelimit`. Pass client IP from the controller (`DeviceUtils`). Blank IP → key `unknown`.

Store and send the **canonical** address (Gmail still delivers).

### 3. SMS IP hourly

Add `maxSendPerIpPerHour=5` on `PhoneVerificationProperties`. Pass client IP from controller. Per-phone cap stays 5/hour.

### 4. Gemini hourly

`PaidAiRateLimiter` (in-memory `KeyedHourlyRateLimiter`): **8/hour per login**, **20/hour per IP**, checked before Gemini in `OwnerCopyTranslationService.translateLocale` and `WorkspaceTranslateAllService.run`. Throws existing `RateLimitedException` → 429 `RATE_LIMITED`. Login from `SecurityContext`; IP from controller argument or `DeviceUtils` inside a small helper used by both admin translation entry points.

### 5. Cloudflare (docs only)

Update `docs/CLOUDFLARE-ABUSE-PROTECTION.md` (and a short pointer in DEPLOY) with click-path: orange-cloud **only `api`**, Full (strict), Bot Fight, WAF rate-limit rules matching the paths/numbers above, Stripe webhook bypass, Railway `CF-Connecting-IP` + `app.client-ip.trust-cloudflare-headers=true`. No Account IDs, no secrets.

## Non-goals

- Live Turnstile (still P1, no keys)
- Redis multi-instance limiter
- Changing grey-cloud Vercel records
- Committing production secrets

## Testing

TDD. JUnit for filter, email normalizer/blocklist, email/phone IP hourly, Gemini limiter. No new Maven deps.
