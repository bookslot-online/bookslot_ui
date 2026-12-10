# Defense-in-Depth Abuse Protection Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stop credential stuffing, brute-force, SMS/email bombing, and public-form floods at every app layer without globally locking an account or everyone behind one IP.

**Architecture:** Keep identifier+IP login lock (Mongo, 8/15min) and in-memory minute windows. Expand `AuthAbuseFilter` into independent per-route buckets (login/MFA, other auth, public GET/POST, authenticated, uploads) keyed by client IP (and userId+IP after JWT when present). Fix client-IP extraction so Railway/Cloudflare/nginx see the real client. Unify 429 JSON. Teach every public form to show a countdown lock. Document Cloudflare/nginx in `docs/` (no invented Account IDs). CAPTCHA and warning emails are P1 stubs/docs, not a live vendor integration without keys.

**Tech Stack:** Spring Boot OncePerRequestFilter, existing `KeyedMinuteRateLimiter`, Next.js/vitest, no new Maven deps, no Redis rate-limit backend (comment that multi-instance needs Redis).

## Global Constraints

- Do **not** git commit or git push unless the human later asks (overrides the usual per-task commit step).
- Do **not** lock an account globally across IPs; login lock key stays SHA-256 of `v2|{ip}|{normalized identifier}`.
- Do **not** lock every user on one IP for 15 minutes because of others' login failures; 15-minute lock is identifier+IP only.
- Login/MFA flood cap stays **12 POST/min/IP**; other POST `/api/auth/**` stays **40/min/IP**.
- 429 body is always `{ message, errorCode, retryAfterSeconds }` plus `Retry-After` header; CORS already exposes `Retry-After`.
- Do **not** log WARN on every 429; DEBUG per shed, WARN only on a **new** login lock (already in `LoginAttemptThrottleServiceImpl`) or every **100th** shed.
- In-memory limiters are OK for one instance; comment + config note: multi-instance needs Redis.
- Stripe webhook path is **never** on the IP flood buckets.
- TDD: failing tests first, then code. UI: vitest for helpers; browser-check booking/login/forgot if the env has the app.
- Do not add Turnstile/reCAPTCHA keys or live CAPTCHA verification in P0.
- Do not invent Cloudflare Account IDs.

## Audit (endpoint → threat → exists → add)

| Endpoint | Anon | Cost | Exists | P0 add |
|---|---|---|---|---|
| POST `/api/auth/login` | yes | bcrypt | 12/min IP + 8-fail identifier+IP lock | keep; IP extraction fix |
| POST `/api/auth/mfa/**` | yes | Mongo/SMS | 12/min IP + MFA lock | keep |
| POST other `/api/auth/**` | yes | SMS/email/bcrypt | 40/min IP | keep; phone send 429 not 400 |
| GET `/api/auth/check-availability` | yes | Mongo enum | none | 30/min IP |
| GET `/api/auth/oauth/**` | yes | upstream | none | 30/min IP |
| GET public availability | yes | Mongo | none | 60/min IP |
| GET other `/api/v1/bookslot/public/**` | yes | Mongo/disk | none | 120/min IP |
| POST reservations:request | yes | Mongo+notify | none | 8/min IP |
| POST content-reports / privacy-deletion | yes | email | 10/hour IP (reason `rate_limited`) | + 8/min IP; unify errorCode `RATE_LIMITED` |
| POST claim | JWT | Mongo | none | 8/min IP (write bucket) |
| multipart uploads | JWT | disk | size only | 15/min IP |
| `/api/v1/**` writes | JWT | mixed | deletes 30/h actor | 120/min IP |
| `/api/v1/**` GET | JWT | Mongo | none | 600/min IP |
| POST `/api/v1/stripe/webhook` | sig | Stripe | HMAC | skip buckets |
| Twilio inbound webhook | n/a | — | none | skip if added later |

P1: Cloudflare runbook, CAPTCHA feature-flag design, login/reset notice emails. P2: Redis limiter, Spring security headers duplicate of Next, COOP/CORP.

---

### Task 1: Client IP from Cloudflare / nginx / Railway, not the spoofed first XFF hop

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/common/utils/impl/DeviceUtilsImpl.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/common/utils/DeviceUtilsImplTest.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/config/security/ClientIpProperties.java`

**Interfaces:**
- Consumes: `HttpServletRequest` headers `CF-Connecting-IP`, `True-Client-IP`, `X-Real-IP`, `X-Forwarded-For`
- Produces: `DeviceUtils.getClientIpAddress` returns the TCP client as seen by the edge. Default XFF strategy is **rightmost hop** (the address the immediate reverse proxy appended from the socket). `CF-Connecting-IP` wins when present.

- [ ] **Step 1: Write failing tests** in `DeviceUtilsImplTest.testGetClientIpAddress` (replace the “first IP from X-Forwarded-For” case):

```java
dynamicTest("prefer CF-Connecting-IP over spoofed X-Forwarded-For", () -> {
    HttpServletRequest request = mock(HttpServletRequest.class);
    when(request.getHeader("CF-Connecting-IP")).thenReturn("203.0.113.9");
    when(request.getHeader("X-Forwarded-For")).thenReturn("1.1.1.1, 203.0.113.9");
    assertEquals("203.0.113.9", deviceUtils.getClientIpAddress(request));
}),
dynamicTest("prefer X-Real-IP over spoofed first X-Forwarded-For hop", () -> {
    HttpServletRequest request = mock(HttpServletRequest.class);
    when(request.getHeader("CF-Connecting-IP")).thenReturn(null);
    when(request.getHeader("X-Real-IP")).thenReturn("198.51.100.20");
    when(request.getHeader("X-Forwarded-For")).thenReturn("1.1.1.1, 198.51.100.20");
    assertEquals("198.51.100.20", deviceUtils.getClientIpAddress(request));
}),
dynamicTest("use rightmost X-Forwarded-For hop when no CF or X-Real-IP", () -> {
    HttpServletRequest request = mock(HttpServletRequest.class);
    when(request.getHeader("CF-Connecting-IP")).thenReturn(null);
    when(request.getHeader("X-Real-IP")).thenReturn(null);
    when(request.getHeader("X-Forwarded-For")).thenReturn("1.1.1.1, 198.51.100.7");
    assertEquals("198.51.100.7", deviceUtils.getClientIpAddress(request));
}),
```

Keep existing tests for single XFF value, X-Real-IP alone, remoteAddr, trim. Change the old “return first IP from X-Forwarded-For when multiple” test to the rightmost-hop case above (do not keep both).

- [ ] **Step 2: Run** `"/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn" -o -Dtest=DeviceUtilsImplTest test` from `bookslot_server`. Expected: FAIL on the new CF / rightmost cases.

- [ ] **Step 3: Implement** `ClientIpProperties` prefix `app.client-ip` with unused-for-now `int trustedProxyCount = 1` documented in a class javadoc: “In-memory limits are per JVM; Redis is required if more than one API replica shares a public VIP.” Then change `getClientIpAddress`:

```java
@Override
public String getClientIpAddress(HttpServletRequest request) {
    String cf = firstHeader(request, "CF-Connecting-IP");
    if (cf != null) {
        return cf;
    }
    String trueClient = firstHeader(request, "True-Client-IP");
    if (trueClient != null) {
        return trueClient;
    }
    String realIp = firstHeader(request, "X-Real-IP");
    if (realIp != null) {
        return realIp;
    }
    String xForwardedFor = request.getHeader("X-Forwarded-For");
    if (StringUtils.hasText(xForwardedFor)) {
        String[] hops = xForwardedFor.split(",");
        return hops[hops.length - 1].trim();
    }
    return request.getRemoteAddr();
}

private static String firstHeader(HttpServletRequest request, String name) {
    String value = request.getHeader(name);
    if (!StringUtils.hasText(value)) {
        return null;
    }
    return value.split(",")[0].trim();
}
```

Injecting `ClientIpProperties` into `DeviceUtilsImpl` is optional if unused; still create the class so Task 7 docs can point at `app.client-ip`. If constructor injection would break existing tests that `new DeviceUtilsImpl()`, do **not** add a required constructor arg — keep `DeviceUtilsImpl` no-args.

- [ ] **Step 4: Re-run** `DeviceUtilsImplTest`. Expected: PASS.

- [ ] **Step 5: Do not commit.**

---

### Task 2: Multi-bucket `AuthAbuseFilter` (P0 routes) with skip for Stripe webhook

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/config/security/LoginSecurityProperties.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/security/ratelimit/AuthAbuseFilter.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/security/ratelimit/AuthAbuseFilterTest.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/security/ratelimit/KeyedMinuteRateLimiter.java` (javadoc only: multi-instance Redis)

**Interfaces:**
- Consumes: `DeviceUtils.getClientIpAddress`, `LoginSecurityProperties` new ints with defaults below
- Produces: 429 `AUTH_RATE_LIMITED` for `/api/auth/**`; 429 `RATE_LIMITED` for other buckets; Stripe webhook never limited

Defaults (add getters/setters on `LoginSecurityProperties`, prefix still `app.login` **or** add fields on a new `AppRateLimitProperties` `app.rate-limit` — prefer **new** `AppRateLimitProperties` so disabling login lock does not disable flood caps):

| property | default | match |
|---|---|---|
| enabled | true | all buckets |
| maxLoginPostsPerMinute | 12 | POST `/api/auth/login`, POST path contains `/api/auth/mfa/` |
| maxAuthPostsPerMinute | 40 | other POST `/api/auth` |
| maxAuthGetsPerMinute | 30 | GET `/api/auth/check-availability`, GET `/api/auth/oauth/` |
| maxPublicAvailabilityGetsPerMinute | 60 | GET `/api/v1/bookslot/public/availability` |
| maxPublicGetsPerMinute | 120 | other GET `/api/v1/bookslot/public/` |
| maxPublicPostsPerMinute | 8 | POST `/api/v1/bookslot/public/` |
| maxAuthenticatedGetsPerMinute | 600 | GET `/api/v1/` except public GET already bucketed |
| maxAuthenticatedWritesPerMinute | 120 | POST/PUT/PATCH/DELETE `/api/v1/` except webhook and public POST |
| maxUploadsPerMinute | 15 | Content-Type starts with `multipart/` |
| skip | | path equals `/api/v1/stripe/webhook` or ends with `/stripe/webhook` |

Copy `maxLoginPostsPerMinute` / `maxAuthPostsPerMinute` **from** `LoginSecurityProperties` into `AppRateLimitProperties` with the same defaults. `AuthAbuseFilter` should take `AppRateLimitProperties` + `DeviceUtils` + `Clock`. Keep `LoginSecurityProperties` login lock fields unchanged. Filter `enabled` flag: `AppRateLimitProperties.enabled` (default true). If `LoginSecurityProperties.enabled` is false, **still** apply flood caps.

Key = client IP (blank → `unknown`). Upload bucket is **additional** to the write bucket: a multipart POST consumes upload AND write (both must allow). Login POST only uses the login bucket (not the generic write bucket).

Shed log: `log.debug` per 429. `AtomicLong shedCount`; every 100th shed `log.warn("API rate-limit shed count={}", shedCount)`.

429 writer:

```java
private static void writeTooManyRequests(HttpServletResponse response, String errorCode, long retryAfterSeconds)
    throws IOException {
    response.setStatus(429);
    response.setCharacterEncoding("UTF-8");
    response.setContentType(MediaType.APPLICATION_JSON_VALUE);
    response.setHeader(HttpHeaders.RETRY_AFTER, String.valueOf(retryAfterSeconds));
    response.getWriter().write(
        "{\"message\":\"Too many requests. Try again later.\",\"errorCode\":\""
            + errorCode
            + "\",\"retryAfterSeconds\":"
            + retryAfterSeconds
            + "}"
    );
}
```

Auth paths keep `AUTH_RATE_LIMITED`. All other buckets use `RATE_LIMITED`.

- [ ] **Step 1: Failing tests** in `AuthAbuseFilterTest` (construct filter with `AppRateLimitProperties` with tiny limits like login=2, publicPost=1, authGet=1, publicGet=1, availability=1, authWrite=1, upload=1). Cases:

1. Existing: third POST login → 429 AUTH_RATE_LIMITED, chain invoked twice.
2. POST `/api/auth/register` uses auth-post limiter, not login limiter (login limit=1, auth-post=40: two logins 429, two registers still 200).
3. GET `/api/auth/check-availability` twice with `maxAuthGetsPerMinute=1` → second 429 AUTH_RATE_LIMITED.
4. POST `/api/v1/bookslot/public/reservations:request` twice with `maxPublicPostsPerMinute=1` → second 429 RATE_LIMITED; a third POST `/api/auth/login` from same IP still allowed if under login cap (proves login flood does not starve booking and vice versa — use **different** IPs or separate tests: (a) login flood does not 429 reservation; (b) reservation flood does not 429 login).
5. POST `/api/v1/stripe/webhook` 20 times with `maxAuthenticatedWritesPerMinute=1` → all pass through.
6. GET `/api/v1/bookslot/public/availability` with `maxPublicAvailabilityGetsPerMinute=1` → second 429; GET storefront still allowed if `maxPublicGetsPerMinute=40`.

Remove or invert `getAvailabilityIsNotRateLimited` — check-availability **is** limited.

- [ ] **Step 2: Run** `mvn -o -Dtest=AuthAbuseFilterTest test`. Expected FAIL (constructor / new cases).

- [ ] **Step 3: Implement** `AppRateLimitProperties` + rewrite `AuthAbuseFilter` classification. Wire `SecurityConfig` if constructor changes (`AuthAbuseFilter` stays a `@Component @Profile("!test")`). Register the same filter before JWT as today.

Classify in one method `Bucket classify(HttpServletRequest req)` returning enum SKIP, LOGIN, AUTH_POST, AUTH_GET, PUBLIC_POST, PUBLIC_AVAILABILITY, PUBLIC_GET, AUTH_GET_API, AUTH_WRITE, plus UPLOAD as extra limiter. Ignore non-API paths (no `/api/`) as SKIP.

- [ ] **Step 4: Re-run** `AuthAbuseFilterTest`. Expected PASS. Also run `KeyedMinuteRateLimiterTest`.

- [ ] **Step 5: Do not commit.**

---

### Task 3: Phone send + public hourly limiter use unified 429

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/phone/impl/PhoneVerificationServiceImpl.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/KeyedHourlyRateLimiter.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/exception/GlobalExceptionHandler.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/exception/PhoneSendRateLimitException.java` (mirror `EmailSendRateLimitException`)
- Tests: existing phone verification tests; `BookslotContentReportServiceTest`, `BookslotPrivacyDeletionServiceTest`, `GlobalExceptionHandlerTest`

**Interfaces:**
- Consumes: `ResendCooldownException`, `EmailSendRateLimitException` pattern
- Produces: phone cooldown → 429 `RESEND_COOLDOWN`; phone hourly → 429 `PHONE_SEND_RATE_LIMIT`; hourly IP posts → 429 `RATE_LIMITED` with `retryAfterSeconds` (not `errorCode=rate_limited`)

- [ ] **Step 1: Failing tests.** Phone: if a test already expects 400 on too many sends, change expected status to 429 after implementation — first add/adjust a unit test on `PhoneVerificationServiceImpl` or handler:

```java
dynamicTest("Phone send rate limit is 429 PHONE_SEND_RATE_LIMIT with Retry-After", () -> {
    mockMvc.perform(get("/test/phone-send-rate-limit"))
        .andExpect(status().isTooManyRequests())
        .andExpect(jsonPath("$.errorCode").value("PHONE_SEND_RATE_LIMIT"));
}),
```

Add a test endpoint next to existing `/test/auth-login-locked` in `GlobalExceptionHandlerTest`. For hourly limiter, add `KeyedHourlyRateLimiter` test or assert `BookslotContentReportService` throws `ResponseStatusException` whose reason is `RATE_LIMITED` **or** better: throw a small `RateLimitedException(retryAfterSeconds)` handled like login lock.

Prefer new exception:

```java
public class RateLimitedException extends IllegalStateException {
    private final long retryAfterSeconds;
    public RateLimitedException(long retryAfterSeconds) {
        super("Too many requests. Try again later.");
        this.retryAfterSeconds = Math.max(1, retryAfterSeconds);
    }
}
```

`KeyedHourlyRateLimiter.check` computes retry as seconds until the oldest hit leaves the hour window, then throws `RateLimitedException`. Handler maps to 429 `RATE_LIMITED`. Update tests that `assertEquals("rate_limited", ex.getReason())` to expect `RateLimitedException`.

- [ ] **Step 2: Run those tests — expect FAIL.**

- [ ] **Step 3: Implement exceptions + `PhoneVerificationServiceImpl.assertSendAllowed`:**

```java
if (secondsSince < properties.getResendCooldownSeconds()) {
    throw new ResendCooldownException(properties.getResendCooldownSeconds() - secondsSince);
}
...
if (recentSends >= properties.getMaxSendPerHour()) {
    throw new PhoneSendRateLimitException(3600);
}
```

`PhoneSendRateLimitException` extends `IllegalStateException` like email; handler must be **before** generic `IllegalStateException`.

- [ ] **Step 4: Run** `mvn -o -Dtest=GlobalExceptionHandlerTest,BookslotContentReportServiceTest,BookslotPrivacyDeletionServiceTest test` plus any `PhoneVerification*Test`. Expected PASS.

- [ ] **Step 5: Do not commit.**

---

### Task 4: UI lock classifier includes `RATE_LIMITED` / `PHONE_SEND_RATE_LIMIT` and Retry-After on verification/register

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/auth/authHttpError.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/auth/authHttpError.test.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/email/emailVerificationApi.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/phone/phoneVerificationApi.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/auth/RegisterForm.tsx` (Retry-After header on register POST)
- Test: `/Users/s4mdeveloper/git/bookslot_ui/lib/email/emailVerificationApi.ts` if tests exist; else `authHttpError.test.ts` only

**Interfaces:**
- Consumes: `classifyAuthHttpError`
- Produces: `LOCK_ERROR_CODES` includes `RATE_LIMITED`, `PHONE_SEND_RATE_LIMIT`; `classifiedAuthErrorFromUnknown` treats `ApiRequestError` 429 as lock

- [ ] **Step 1: Failing vitest** in `authHttpError.test.ts`:

```ts
it("treats RATE_LIMITED and PHONE_SEND_RATE_LIMIT as locks", () => {
  expect(classifyAuthHttpError(429, { errorCode: "RATE_LIMITED", retryAfterSeconds: 12 })).toMatchObject({
    kind: "lock",
    errorCode: "RATE_LIMITED",
    retryAfterSeconds: 12,
  });
  expect(classifyAuthHttpError(429, { errorCode: "PHONE_SEND_RATE_LIMIT", retryAfterSeconds: 40 }).kind).toBe("lock");
});
```

Also: `classifiedAuthErrorFromUnknown` on `{ status: 429, errorCode: "RATE_LIMITED", retryAfterSeconds: 8 }` → lock.

- [ ] **Step 2: `npx vitest run lib/auth/authHttpError.test.ts`. Expected FAIL.**

- [ ] **Step 3: Add codes to `LOCK_ERROR_CODES`. In `emailVerificationApi` / `phoneVerificationApi` parse `Retry-After` like `fetchJSON` (`parseRetryAfterSeconds(body.retryAfterSeconds, res.headers.get("Retry-After"))`). Register POST: `new ApiRequestError(..., data.retryAfterSeconds ?? parseRetryAfterSeconds(undefined, res.headers.get("Retry-After")))`.**

`checkEmailAvailability`: on `res.status === 429` throw `ApiRequestError` (or return a result object). Do **not** `return true` (that hides the lock). RegisterForm catch should show lock via existing `registerErrorMessage` / `lockMessageFromUnknown`.

- [ ] **Step 4: vitest those files PASS.**

- [ ] **Step 5: Do not commit.**

---

### Task 5: Countdown lock on forgot/reset/register/booking/report/privacy forms

**Files:**
- Create: `/Users/s4mdeveloper/git/bookslot_ui/lib/auth/useSubmitLock.ts`
- Create: `/Users/s4mdeveloper/git/bookslot_ui/lib/auth/useSubmitLock.test.ts`
- Modify: `ForgotPasswordForm.tsx`, `ResetPasswordForm.tsx`, `RegisterForm.tsx`, `ContentReportForm.tsx`, `DeleteRequestForm.tsx`, `BookingSheet.tsx`, `mapReservationError.ts` / `reservationsApi.ts`, `legal-strings` + `ui-strings` for `{time}` rate-limit copy
- Modify: `intakeError.ts` to use lock classifier + `{time}`

**Interfaces:**
- Consumes: `classifyAuthHttpError`, `authLockMessage`, `formatLockCountdown`
- Produces: `useSubmitLock({ template })` → `{ locked, remainingSeconds, applyLockFromUnknown, applyLockSeconds, submitDisabled, waitLabel }`

Copy `useSubmitLock` from LoginForm's `lockedUntilMs` interval pattern. Do **not** refactor LoginForm in this task unless it is a 5-line swap (optional).

Forgot/reset: `disabled={pending || locked}`, button text `waitButton` when locked.

Register: same on submit buttons.

Legal forms: `formErrorRateLimited` must include `{time}` in en/uk/ru (other locales can keep English). `intakeError` if lock: `authLockMessage(rateLimited, seconds)` else existing.

Booking: `requestReservation` throw `ApiRequestError` with status/errorCode/retryAfterSeconds instead of plain `Error`. `BookingSheet` apply lock; disable confirm; show `temporarilyLocked` or new `errRateLimited` with `{time}`. Add `errRateLimited` to `ui-strings` en/uk/ru matching auth copy.

- [ ] **Step 1: vitest `useSubmitLock`** — fake timers: `applyLockSeconds(3)` → locked true, after 3s false. (If hook testing is heavy, test a pure `lockUntil(now, seconds)` helper used by the hook.)

- [ ] **Step 2: FAIL then implement hook.**

- [ ] **Step 3: Wire forms. `intakeError` tests if present.**

- [ ] **Step 4: `npx vitest run lib/auth/useSubmitLock.test.ts lib/legal/intakeError.ts` (and any new tests). PASS.**

- [ ] **Step 5: Do not commit.**

---

### Task 6: Stop client hammering on 429 (availability poll + check-availability)

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/lib/bookslot/availabilityApi.ts`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/components/salon/booking/BookingSheet.tsx`
- Tests: add `availabilityApi` error type or BookingSheet is hard to test — extract `shouldPauseAvailabilityPoll(error): boolean`

**Interfaces:**
- Consumes: 429 from `fetchPublicAvailability`
- Produces: poll interval clears / skips until `retryAfterSeconds`; no retry storm

- [ ] **Step 1: Test** `shouldPauseAvailabilityPoll`:

```ts
export function shouldPauseAvailabilityPoll(err: unknown): boolean {
  return err instanceof ApiRequestError && err.status === 429;
}
```

- [ ] **Step 2: FAIL if needed (new file `availabilityPoll.ts`).**

- [ ] **Step 3: `fetchPublicAvailability` throws `ApiRequestError` with Retry-After. In `BookingSheet` tick: on 429 set pause until Date.now()+retry; skip fetch while paused.**

- [ ] **Step 4: vitest PASS.**

- [ ] **Step 5: Do not commit.**

---

### Task 7: Cloudflare / nginx runbook + CAPTCHA/email P1 notes (no Account ID)

**Files:**
- Create: `/Users/s4mdeveloper/git/bookslot_ui/docs/CLOUDFLARE-ABUSE-PROTECTION.md`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/docs/DEPLOY-POKROKOVO-UA.md` — short pointer to the new doc (Cloudflare currently DNS-only)
- Optional comment in `AppRateLimitProperties`: Redis for multi-instance

**Interfaces:** none.

Doc must state:
- Today Cloudflare is **DNS-only (grey cloud)** per deploy guide; orange-cloud is required for DDoS/WAF/bot fight.
- Enable (checklist, no Account ID): Proxy status orange for `api.bookslot.online`; Bot Fight; WAF rate-limit rules on `/api/auth/*`, `/api/v1/bookslot/public/*`, uploads; DDoS L3/L7.
- nginx/Railway must set `X-Real-IP` / `CF-Connecting-IP` from the connecting client and **not** trust the leftmost client-supplied XFF. Backend order: CF-Connecting-IP → True-Client-IP → X-Real-IP → rightmost XFF.
- Suggested nginx snippets: `real_ip_header CF-Connecting-IP;` + `set_real_ip_from` Cloudflare IP ranges (link to https://www.cloudflare.com/ips/ — do not paste a stale full list); `limit_req`, `client_max_body_size`, timeouts.
- Webhooks: Stripe path bypass at Cloudflare or allowlist Stripe IPs; never apply login-style bans to `/api/v1/stripe/webhook`.
- P1 CAPTCHA: Cloudflare Turnstile siteverify on login after N failures, feature flag `app.captcha.enabled`, off until keys exist.
- P1 emails: “login/reset attempted” to the account owner, IP+time, max N/hour, no indication whether password was correct.

- [ ] **Step 1: Write the markdown file (no tests).**
- [ ] **Step 2: Link from DEPLOY doc in one short subsection.**
- [ ] **Step 3: Do not commit.**

---

## Spec coverage (self-review)

- A Edge/nginx: Task 7 + Task 1 IP
- B Global filter: Task 2
- C Auth abuse: existing lock + Task 2/3; CAPTCHA/emails documented Task 7 not coded
- D Public booking/report: Task 2 + 3 + 5
- E Uploads count: Task 2 multipart bucket
- F Webhooks skip: Task 2
- G Headers: already on Next; not duplicating in P0
- H UI 429: Tasks 4–6
- I Observability: Task 2 shed counter
