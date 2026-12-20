# Cost-endpoint abuse protection Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Cap every money-spending HTTP path (Resend, Twilio, Gemini) with dedicated IP minute buckets plus hourly identity/IP limits, harden Gmail/disposable OTP targets, and document Cloudflare orange-cloud WAF steps.

**Architecture:** Extend `AuthAbuseFilter` with PAID_SEND and PAID_AI buckets classified before generic auth/write. Canonicalize emails and block SMS-gateway domains inside email verification. Reuse a public `KeyedHourlyRateLimiter` in `security.ratelimit` for IP (email/SMS) and login+IP (Gemini). Docs-only for Cloudflare clicks.

**Tech Stack:** Spring Boot filter + existing 429 JSON, JUnit 5 / Mockito, no new Maven deps, Next.js docs markdown.

## Global Constraints

- Do **not** push to remote.
- Commit on the feature branch `feat/cost-abuse-protection` in **both** repos when a task changes that repo.
- Do **not** invent Cloudflare Account IDs or commit API tokens / Turnstile secrets.
- 429 body stays `{ message, errorCode, retryAfterSeconds }` plus `Retry-After`.
- Auth paths under `/api/auth/**` keep errorCode `AUTH_RATE_LIMITED`. `/api/v1/**` paid buckets use `RATE_LIMITED`.
- Stripe webhook path stays SKIP.
- TDD: failing tests first.
- Do not enable `trust-cloudflare-headers` by default (grey cloud still true).
- In-memory hourly limiters are per JVM; comment that multi-instance needs Redis.
- Work in `/Users/s4mdeveloper/git/bookslot_server` and `/Users/s4mdeveloper/git/bookslot_ui` (no extra worktree).
- Maven: `"/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn" -o -DskipTests` is for compile; tests: same binary `-o -Dtest=ClassName test` from server root. If `-o` fails missing deps, retry without `-o`.
- Do not revert unrelated dirty files (`application-dev.yml`, `docs/DEPLOY-POKROKOVO-UA.md` unless this task edits the latter pointer).

---

### Task 1: PAID_SEND and PAID_AI filter buckets

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/config/security/AppRateLimitProperties.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/security/ratelimit/AuthAbuseFilter.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/security/ratelimit/AuthAbuseFilterTest.java`

**Interfaces:**
- Consumes: existing `KeyedMinuteRateLimiter`, `DeviceUtils`, `AppRateLimitProperties`
- Produces: `AppRateLimitProperties.maxPaidSendsPerMinute` default 5; `maxPaidAiPostsPerMinute` default 3; `AuthAbuseFilter.Bucket.PAID_SEND`, `PAID_AI`

- [x] **Step 1: Write failing tests** in `AuthAbuseFilterTest` (after setUp already builds the filter; add properties in those tests and reconstruct the filter):

```java
    @Test
    void emailVerificationSendUsesPaidSendNotAuthPost() throws Exception {
        properties.setMaxPaidSendsPerMinute(1);
        properties.setMaxAuthPostsPerMinute(40);
        filter = new AuthAbuseFilter(deviceUtils, properties, clock);

        post("/api/auth/email-verification/send");
        MockHttpServletResponse second = post("/api/auth/email-verification/send");
        assertEquals(429, second.getStatus());
        assertTrue(second.getContentAsString().contains("AUTH_RATE_LIMITED"));

        MockHttpServletResponse register = post("/api/auth/register");
        assertEquals(200, register.getStatus());
    }

    @Test
    void mfaEmailSendUsesPaidSendWithGenericErrorCode() throws Exception {
        properties.setMaxPaidSendsPerMinute(1);
        properties.setMaxAuthenticatedWritesPerMinute(40);
        filter = new AuthAbuseFilter(deviceUtils, properties, clock);

        post("/api/v1/mfa/email/send");
        MockHttpServletResponse second = post("/api/v1/mfa/email/send");
        assertEquals(429, second.getStatus());
        assertTrue(second.getContentAsString().contains("RATE_LIMITED"));
        assertTrue(!second.getContentAsString().contains("AUTH_RATE_LIMITED"));
    }

    @Test
    void translateLocaleUsesPaidAiNotWriteBucket() throws Exception {
        properties.setMaxPaidAiPostsPerMinute(1);
        properties.setMaxAuthenticatedWritesPerMinute(40);
        filter = new AuthAbuseFilter(deviceUtils, properties, clock);

        post("/api/v1/bookslot/admin/workspaces/ws1/translations/locale");
        MockHttpServletResponse second =
            post("/api/v1/bookslot/admin/workspaces/ws1/translations/locale");
        assertEquals(429, second.getStatus());
        assertTrue(second.getContentAsString().contains("RATE_LIMITED"));

        MockHttpServletResponse patch = post("/api/v1/bookslot/admin/workspaces/ws1");
        assertEquals(200, patch.getStatus());
    }
```

Also assert classify:

```java
    @Test
    void paidSendAndAiClassification() {
        assertEquals(AuthAbuseFilter.Bucket.PAID_SEND,
            filter.classify(new MockHttpServletRequest("POST", "/api/auth/phone-verification/send")));
        assertEquals(AuthAbuseFilter.Bucket.PAID_SEND,
            filter.classify(new MockHttpServletRequest("POST", "/api/auth/password-reset/request")));
        assertEquals(AuthAbuseFilter.Bucket.PAID_SEND,
            filter.classify(new MockHttpServletRequest("POST", "/api/v1/mfa/sms/send")));
        assertEquals(AuthAbuseFilter.Bucket.PAID_AI,
            filter.classify(new MockHttpServletRequest("POST", "/api/v1/bookslot/admin/workspaces/ws1/translations/run")));
        assertEquals(AuthAbuseFilter.Bucket.LOGIN,
            filter.classify(new MockHttpServletRequest("POST", "/api/auth/mfa/verify")));
    }
```

- [x] **Step 2: Run** from `/Users/s4mdeveloper/git/bookslot_server`:

`"/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn" -o -Dtest=AuthAbuseFilterTest test`

Expected: FAIL (missing properties / buckets).

- [x] **Step 3: Implement**

On `AppRateLimitProperties` add:

```java
    private int maxPaidSendsPerMinute = 5;
    private int maxPaidAiPostsPerMinute = 3;
```

On `AuthAbuseFilter`: add enum values `PAID_SEND`, `PAID_AI`; construct two more `KeyedMinuteRateLimiter`s from the new properties; in `classify`, **after** webhook skip and **before** login:

```java
        if (post && isPaidSend(path)) {
            return Bucket.PAID_SEND;
        }
```

and **before** AUTH_WRITE / AUTH_GET_API writes:

```java
        if (post && isPaidAi(path)) {
            return Bucket.PAID_AI;
        }
```

Helpers (exact paths, no regex):

```java
    private static boolean isPaidSend(String path) {
        return path.equals("/api/auth/email-verification/send")
            || path.equals("/api/auth/phone-verification/send")
            || path.equals("/api/auth/password-reset/request")
            || path.equals("/api/v1/mfa/email/send")
            || path.equals("/api/v1/mfa/sms/send");
    }

    private static boolean isPaidAi(String path) {
        return path.startsWith("/api/v1/bookslot/")
            && (path.endsWith("/translations/locale") || path.endsWith("/translations/run"));
    }
```

Wire `limiterFor` and `errorCodeFor`:

- PAID_SEND + path starting `/api/auth` → AUTH_RATE_LIMITED  
- PAID_SEND otherwise and PAID_AI → RATE_LIMITED  

Because `errorCodeFor` only has the bucket, encode: PAID_SEND uses AUTH_ERROR only if we split, **or** pass path into `errorCodeFor`. Simplest: `errorCodeFor(bucket, path)` — if `bucket == PAID_SEND && path.startsWith("/api/auth")` then AUTH_ERROR else if LOGIN/AUTH_POST/AUTH_GET then AUTH_ERROR else GENERIC_ERROR.

- [x] **Step 4: Re-run** `AuthAbuseFilterTest`. Expected PASS. Also run `KeyedMinuteRateLimiterTest`.

- [x] **Step 5: Commit** in bookslot_server:

```bash
git add src/main/java/com/panasiuk/pidkati/config/security/AppRateLimitProperties.java \
  src/main/java/com/panasiuk/pidkati/security/ratelimit/AuthAbuseFilter.java \
  src/test/java/com/panasiuk/pidkati/security/ratelimit/AuthAbuseFilterTest.java
git commit -m "$(cat <<'EOF'
Tighten per-IP caps on email, SMS, and Gemini routes.

Generic auth/write buckets were too loose for endpoints that spend Resend, Twilio, or Gemini quota.
EOF
)"
```

---

### Task 2: Email canonicalization, blocklist, IP hourly cap

**Files:**
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/email/EmailIdentity.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/service/email/EmailIdentityTest.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/security/ratelimit/KeyedHourlyRateLimiter.java` (public copy of the bookslot package-private class; do **not** delete the old one in this task)
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/config/email/EmailVerificationProperties.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/email/EmailVerificationService.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/email/impl/EmailVerificationServiceImpl.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/controller/email/EmailVerificationController.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/service/email/impl/EmailVerificationServiceImplTest.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/resources/application-prod.yml` (`max-send-per-hour` default 5, add `max-send-per-ip-per-hour`)

**Interfaces:**
- Consumes: `DeviceUtils.getClientIpAddress`
- Produces: `EmailIdentity.canonicalize(String)` / `EmailIdentity.assertSendable(String)`; `sendCode(..., String clientIp)`; `EmailVerificationProperties.maxSendPerIpPerHour` default 8; `maxSendPerHour` default **5**

- [x] **Step 1: Failing tests** `EmailIdentityTest`:

```java
class EmailIdentityTest {
    @Test
    void canonicalizeGmailDotsPlusAndGooglemail() {
        assertEquals("antiques1876@gmail.com",
            EmailIdentity.canonicalize("a.n.tiq.ue.s.18.76+bot@googlemail.com"));
        assertEquals("user@yahoo.com", EmailIdentity.canonicalize("User+tag@Yahoo.com"));
    }

    @Test
    void rejectSmsGatewayAndDisposable() {
        assertThrows(IllegalArgumentException.class,
            () -> EmailIdentity.assertSendable(EmailIdentity.canonicalize("8642487259@tmomail.net")));
        assertThrows(IllegalArgumentException.class,
            () -> EmailIdentity.assertSendable("x@mailinator.com"));
    }

    @Test
    void allowNormalMailbox() {
        EmailIdentity.assertSendable("savivaleriia27@gmail.com");
    }
}
```

`EmailVerificationServiceImplTest`: mock repo/user/verificationEmail; construct service with Clock fixed, properties maxSendPerHour=5, maxSendPerIpPerHour=2, and a real `KeyedHourlyRateLimiter(clock, 2)` **or** inject limiter. Prefer constructor injection of `KeyedHourlyRateLimiter` built in `@Bean` — keep it simpler: service constructs `new KeyedHourlyRateLimiter(clock, properties.getMaxSendPerIpPerHour())` in constructor (same pattern as BookslotPrivacyDeletionService). Tests:

1. `a.n.tiq.ue.s@gmail.com` saves challenge email `antiques@gmail.com` and send uses that.
2. Third send from same IP (`"198.51.100.7"`) with different canonical emails throws `EmailSendRateLimitException`.
3. `tmomail.net` throws `IllegalArgumentException` and never calls `verificationEmailService`.

Update `sendCode` signature to add `String clientIp` last. Only `EmailVerificationController` calls it — pass `deviceUtils.getClientIpAddress(httpRequest)`.

- [x] **Step 2: Run** `EmailIdentityTest` and `EmailVerificationServiceImplTest` — FAIL (classes missing).

- [x] **Step 3: Implement `EmailIdentity`:**

```java
public final class EmailIdentity {
    private static final Set<String> BLOCKED_DOMAINS = Set.of(
        "tmomail.net", "txt.att.net", "vtext.com", "vmobl.com",
        "sms.mycricket.com", "messaging.sprintpcs.com", "email.uscc.net",
        "mms.att.net", "myvzw.com", "mailinator.com", "guerrillamail.com",
        "sharklasers.com", "tempmail.com", "10minutemail.com", "yopmail.com"
    );

    private EmailIdentity() {}

    public static String canonicalize(String email) {
        if (StringUtils.isBlank(email)) {
            throw new IllegalArgumentException("Email is required");
        }
        String trimmed = email.trim().toLowerCase(Locale.ROOT);
        int at = trimmed.lastIndexOf('@');
        if (at <= 0 || at == trimmed.length() - 1) {
            throw new IllegalArgumentException("Invalid email format");
        }
        String local = trimmed.substring(0, at);
        String domain = trimmed.substring(at + 1);
        int plus = local.indexOf('+');
        if (plus >= 0) {
            local = local.substring(0, plus);
        }
        if ("googlemail.com".equals(domain) || "gmail.com".equals(domain)) {
            local = local.replace(".", "");
            domain = "gmail.com";
        }
        String canonical = local + "@" + domain;
        if (!EMAIL_PATTERN.matcher(canonical).matches() || local.isEmpty()) {
            throw new IllegalArgumentException("Invalid email format");
        }
        return canonical;
    }

    public static void assertSendable(String canonicalEmail) {
        int at = canonicalEmail.lastIndexOf('@');
        String domain = canonicalEmail.substring(at + 1);
        if (BLOCKED_DOMAINS.contains(domain)) {
            throw new IllegalArgumentException("This email provider is not allowed");
        }
    }
}
```

Use the same `EMAIL_PATTERN` as `EmailVerificationServiceImpl` (move the pattern constant into `EmailIdentity` and delete the duplicate in the impl).

Public limiter:

```java
package com.panasiuk.pidkati.security.ratelimit;
// copy bookslot KeyedHourlyRateLimiter but public; keep throwing RateLimitedException
```

For **email IP** cap throw `EmailSendRateLimitException` (not generic RateLimitedException) so the client sees `EMAIL_SEND_RATE_LIMIT`. Catch limiter exception or duplicate check logic: wrap:

```java
        try {
            ipSendLimiter.check(ipKey(clientIp));
        } catch (RateLimitedException e) {
            throw new EmailSendRateLimitException(e.getRetryAfterSeconds());
        }
```

`EmailVerificationServiceImpl` fields: add `KeyedHourlyRateLimiter ipSendLimiter` constructed as `new KeyedHourlyRateLimiter(clock, properties.getMaxSendPerIpPerHour())`.

Replace `normalizeEmail` body with `EmailIdentity.canonicalize` + `assertSendable`.

`EmailVerificationProperties`:

```java
    private int maxSendPerHour = 5;
    private int maxSendPerIpPerHour = 8;
```

prod yml:

```yaml
  email-verification:
    resend-cooldown-seconds: ${EMAIL_VERIFICATION_RESEND_COOLDOWN_SECONDS:15}
    max-send-per-hour: ${EMAIL_VERIFICATION_MAX_SEND_PER_HOUR:5}
    max-send-per-ip-per-hour: ${EMAIL_VERIFICATION_MAX_SEND_PER_IP_PER_HOUR:8}
```

Controller: inject `DeviceUtils` and `HttpServletRequest`.

- [x] **Step 4: Run** `EmailIdentityTest,EmailVerificationServiceImplTest`. Expected PASS. Compile the module so AuthServiceImpl still compiles (it does not call `sendCode`).

- [x] **Step 5: Commit** server only.

```bash
git commit -m "$(cat <<'EOF'
Stop email OTP bombing via Gmail aliases, SMS gateways, and per-IP hourly caps.

Resend was reachable with dotted Gmail and tmomail.net because limits keyed only the raw address.
EOF
)"
```

---

### Task 3: SMS IP hourly + Gemini hourly

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/config/phone/PhoneVerificationProperties.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/phone/PhoneVerificationService.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/phone/impl/PhoneVerificationServiceImpl.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/controller/phone/PhoneVerificationController.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/service/phone/impl/PhoneVerificationServiceImplTest.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/config/gemini/PaidAiRateLimitProperties.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/i18n/PaidAiRateLimiter.java`
- Create: `/Users/s4mdeveloper/git/bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/i18n/PaidAiRateLimiterTest.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/controller/bookslot/BookslotAdminWorkspaceRestController.java`
- Modify: `/Users/s4mdeveloper/git/bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/BookslotAdminWorkspaceService.java` **or** call limiter in the controller before `translateLocale` / `run` (prefer controller + one helper method on `PaidAiRateLimiter.assertMaySpend(login, ip)` so translation services stay Gemini-only)

**Interfaces:**
- Consumes: Task 2 `KeyedHourlyRateLimiter`, `DeviceUtils`
- Produces: `PhoneVerificationProperties.maxSendPerIpPerHour` default 5; `sendCode(..., String clientIp)`; `PaidAiRateLimitProperties` prefix `app.paid-ai` `maxPerUserPerHour=8` `maxPerIpPerHour=20`; `PaidAiRateLimiter.assertMaySpend(String login, String clientIp)` throws `RateLimitedException`

- [x] **Step 1: Failing tests**

Phone: in `PhoneVerificationServiceImplTest`, change `sendCode` calls to pass `"198.51.100.7"`. Add:

```java
    @Test
    void sendCodeThrowsPhoneSendRateLimitWhenIpHourlyCapReached() {
        properties.setMaxSendPerIpPerHour(1);
        // reconstruct service after property change
        ...
        when(userRepository.existsByPhone(PHONE)).thenReturn(false);
        when(challengeRepository.findFirstByPhoneAndPurposeOrderByCodeSentAtDesc(any(), any()))
            .thenReturn(Optional.empty());
        when(challengeRepository.countByPhoneAndCodeSentAtAfter(any(), any())).thenReturn(0L);
        when(challengeRepository.findByPhoneAndPurposeAndConsumedFalse(any(), any()))
            .thenReturn(List.of());
        when(passwordEncoder.encode(anyString())).thenReturn("hash");
        when(challengeRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        service.sendCode(PHONE, PhoneVerificationPurpose.REGISTER, null, "uk-UA", "198.51.100.7");
        PhoneSendRateLimitException ex = assertThrows(
            PhoneSendRateLimitException.class,
            () -> service.sendCode("+420720510591", PhoneVerificationPurpose.REGISTER, null, "uk-UA", "198.51.100.7")
        );
        assertTrue(ex.getRetryAfterSeconds() > 0);
        verify(smsSender, times(1)).sendVerificationCode(anyString(), anyString(), anyString());
    }
```

`PaidAiRateLimiterTest`:

```java
    @Test
    void blocksEighthUserCallWithinHour() {
        PaidAiRateLimitProperties props = new PaidAiRateLimitProperties();
        props.setMaxPerUserPerHour(2);
        props.setMaxPerIpPerHour(20);
        Clock clock = Clock.fixed(Instant.parse("2026-12-20T12:00:00Z"), ZoneOffset.UTC);
        PaidAiRateLimiter limiter = new PaidAiRateLimiter(props, clock);
        limiter.assertMaySpend("owner1", "1.1.1.1");
        limiter.assertMaySpend("owner1", "1.1.1.1");
        assertThrows(RateLimitedException.class, () -> limiter.assertMaySpend("owner1", "1.1.1.1"));
        limiter.assertMaySpend("owner2", "1.1.1.1");
    }

    @Test
    void blocksWhenIpCapHitAcrossUsers() {
        PaidAiRateLimitProperties props = new PaidAiRateLimitProperties();
        props.setMaxPerUserPerHour(20);
        props.setMaxPerIpPerHour(2);
        Clock clock = Clock.fixed(Instant.parse("2026-12-20T12:00:00Z"), ZoneOffset.UTC);
        PaidAiRateLimiter limiter = new PaidAiRateLimiter(props, clock);
        limiter.assertMaySpend("a", "9.9.9.9");
        limiter.assertMaySpend("b", "9.9.9.9");
        assertThrows(RateLimitedException.class, () -> limiter.assertMaySpend("c", "9.9.9.9"));
    }
```

- [x] **Step 2: Run tests — FAIL.**

- [x] **Step 3: Implement**

Phone: `maxSendPerIpPerHour = 5`; `KeyedHourlyRateLimiter` in the impl constructor; wrap to `PhoneSendRateLimitException`. Controller injects `DeviceUtils` + `HttpServletRequest`.

`PaidAiRateLimiter`: two `KeyedHourlyRateLimiter` instances (user vs ip). `assertMaySpend`: if login blank throw `IllegalArgumentException("Authentication required")`; ip blank → `unknown`. Check user first then IP (if IP check fails after user increment, acceptable in-memory skew — check **IP first then user** to avoid burning user quota on IP flood). Order: IP then user.

Controller `translateLocale` and `runTranslations`:

```java
        paidAiRateLimiter.assertMaySpend(
            auth.getName(),
            deviceUtils.getClientIpAddress(request));
```

Need `Authentication` / `Principal` + `HttpServletRequest` parameters. Class already has `@PreAuthorize`.

Enable properties with `@EnableConfigurationProperties` if needed — follow `AppRateLimitProperties` (`@Component` + `@ConfigurationProperties`).

- [x] **Step 4: Run** `PhoneVerificationServiceImplTest,PaidAiRateLimiterTest`. Expected PASS.

- [x] **Step 5: Commit** server.

```bash
git commit -m "$(cat <<'EOF'
Cap Twilio and Gemini spend per IP and per owner.

SMS was only limited per phone number and translation had no Gemini quota guard at all.
EOF
)"
```

---

### Task 4: Cloudflare + deploy runbook

**Files:**
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/docs/CLOUDFLARE-ABUSE-PROTECTION.md`
- Modify: `/Users/s4mdeveloper/git/bookslot_ui/docs/DEPLOY-POKROKOVO-UA.md` (pointer only near 5.4 — do not rewrite the whole deploy guide)

**Interfaces:**
- Consumes: path list and numbers from Tasks 1–3
- Produces: click-path a human can follow in dash.cloudflare.com

- [x] **Step 1:** No unit test. Replace/extend `CLOUDFLARE-ABUSE-PROTECTION.md` so it starts with **Why grey cloud did not stop OTP mail**, then **Do this now** numbered clicks:

1. DNS → `api` record → Proxy status **Proxied** (orange). Leave `@`, `www`, `*` DNS only.
2. SSL/TLS → **Full (strict)**.
3. Security → Bots → **Bot Fight Mode** On (Free).
4. Security → WAF → Rate limiting rules (or Custom rules if the plan has no RL):

| Rule | Expression (Cloudflare) | Limit |
|---|---|---|
| otp-email | `(http.request.uri.path eq "/api/auth/email-verification/send")` | 5 / 1 min / IP |
| otp-phone | `(http.request.uri.path eq "/api/auth/phone-verification/send")` | 5 / 1 min / IP |
| password-reset | `(http.request.uri.path eq "/api/auth/password-reset/request")` | 5 / 1 min / IP |
| mfa-send | `(http.request.uri.path in {"/api/v1/mfa/email/send" "/api/v1/mfa/sms/send"})` | 5 / 1 min / IP |
| gemini | `(http.request.uri.path contains "/translations/locale") or (http.request.uri.path contains "/translations/run")` | 3 / 1 min / IP |
| auth-login | `(http.request.uri.path eq "/api/auth/login")` | 12 / 1 min / IP |

Action: Block (or Managed Challenge). Period 1 minute. Characteristics: IP.

5. WAF exception: skip those rules when `http.request.uri.path eq "/api/v1/stripe/webhook"`.
6. Railway: confirm `CF-Connecting-IP` on API requests. Then set env `CLIENT_IP_TRUST_CLOUDFLARE_HEADERS=true` **only after** orange cloud is on (property `app.client-ip.trust-cloudflare-headers`). If the Java property name differs, grep `ClientIpProperties` and document the **actual** env/yaml key — do not invent.
7. Do **not** orange-cloud Vercel apex/wildcard.

Keep existing nginx snippets and Turnstile P1 notes.

In DEPLOY-POKROKOVO-UA.md step 5.4, add one sentence: after orange-cloud, follow CLOUDFLARE-ABUSE-PROTECTION.md **Do this now** (OTP/Gemini WAF table).

- [x] **Step 2:** Grep `ClientIpProperties` for the real config key and use it.

- [x] **Step 3:** Commit in **bookslot_ui**:

```bash
git commit -m "$(cat <<'EOF'
Document orange-cloud WAF steps that actually sit in front of paid APIs.

Grey-cloud DNS never ran Bot Fight or rate limits, which is why Resend OTP abuse bypassed Cloudflare.
EOF
)"
```

Do not commit unrelated dirty DEPLOY edits that are not this pointer.

---

## Spec coverage

- Filter buckets + numbers → Task 1
- Email canonicalize / blocklist / IP hour / max 5 → Task 2
- SMS IP hour / Gemini hour → Task 3
- Cloudflare clicks → Task 4
