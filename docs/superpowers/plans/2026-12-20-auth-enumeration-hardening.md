---
name: auth-enumeration-hardening
overview: Close remaining Bookslot account-enumeration and auth-hardening gaps (reset 200, dummy bcrypt, Gmail identity, Redis rate-limit buckets, check-availability, hashed reset tokens, shorter JWT, Turnstile flag-off, CF/DEPLOY docs). Item 1 already done; item 9 login/reset owner emails out of scope.
todos:
  - id: t1-reset
    content: Password reset always 200 + dummy delay + PasswordPolicyValidator
    status: pending
  - id: t2-login-timing
    content: Dummy bcrypt on unknown login
    status: pending
  - id: t3-gmail
    content: Gmail canonicalization on register/login/findByEmail
    status: pending
  - id: t4-redis
    content: Redis-backed auth/hourly rate-limit buckets, fail closed
    status: pending
  - id: t5-availability
    content: Stop public email-exists oracle + UI error handling
    status: pending
  - id: t6-reset-hash
    content: Hash password-reset tokens at rest
    status: pending
  - id: t7-jwt
    content: Shrink JWT TTL; document residual XSS; leave CSP Maps-safe
    status: pending
  - id: t8-turnstile
    content: Turnstile after N login failures, flag default off
    status: pending
  - id: t9-docs
    content: DEPLOY pointer, WAF table, tick shipped plans
    status: pending
---

# Auth enumeration hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stop account-existence leaks and replica-split rate limits on Bookslot auth, without implementing login/reset owner-notice emails.

**Architecture:** Keep controllers thin. Put identity lookup, dummy password padding, hashed reset tokens, Redis counters, and Turnstile verify in small testable classes. UI only changes check-availability error handling, JWT cookie max-age, optional Turnstile widget, and docs.

**Tech Stack:** Spring Boot 3 / JUnit 5 / Mockito on `bookslot_server`; Next.js / Vitest on `bookslot_ui`; existing `REDIS_URL` RedisTemplate; Cloudflare Turnstile siteverify behind `app.captcha.enabled=false`.

## Global Constraints

- Work in git worktrees. Branches: `cursor/auth-enumeration-hardening-316d` in **both** repos (cloud agent naming). Do not commit to `main`. Do not merge.
- Server worktree: `/agent/repos/bookslot_server/.worktrees/cursor-auth-enumeration-hardening-316d`
- UI worktree: `/agent/repos/bookslot_ui/.worktrees/cursor-auth-enumeration-hardening-316d`
- TDD: failing test first, watch it fail, then implement. One test = one scenario. No exploit recipes in comments or docs.
- Small methods, SRP, no magic values (named constants), testable package-private or public business logic.
- Item **1** (Railway `APP_CLIENT_IP_TRUST_CLOUDFLARE_HEADERS`) is done — do not redo.
- Item **9** (login/reset owner notice emails) is **out of scope** — do not implement; docs may keep them as not coded.
- No Cloudflare WAF rule that challenges `/api/auth/login` in this PR.
- CSP: do **not** remove `unsafe-inline` / `unsafe-eval` (Google Maps). Adding `challenges.cloudflare.com` for Turnstile is allowed.
- Turnstile site/secret keys are missing: `app.captcha.enabled` default **false**. Do not invent secrets.
- Maven from server worktree: `mvn -q -Dtest=ClassName test` (drop `-o` if deps missing). UI: `npx vitest run <file>`.
- Prefer one PR per repo. PRs in English.
- Redis **fail closed** for auth/hourly rate limits (deny / 429 when Redis errors). This is **stricter** than `BookingCache` / sessions (those fail open to Mongo). Safer for abuse; document the difference. Local/unit tests with no RedisTemplate keep in-memory limiters.
- JWT: **do not** move to httpOnly session cookie in this PR (Bearer-only `JwtAuthenticationFilter`, client-side JWT claim reads, API host `api.*` vs site host). Shrink TTL instead and document residual XSS.
- Dummy identity padding uses `PasswordEncoder.matches` against a **precomputed** bcrypt stub (same cost as real hashes). Do not `Thread.sleep`.
- No placeholders. Follow existing packages (`service.users`, `security.ratelimit`).

## Design decisions (locked)

1. **Reset HTTP:** `PasswordResetRestController.request` already returns 200. `PasswordResetServiceImpl.requestReset` must **not** throw on unknown email or hourly cap (today hourly cap → `IllegalArgumentException` → 400). Unknown and capped known emails: pad with dummy bcrypt, return. Still send mail only when a reset is actually created.
2. **confirmReset:** `PasswordPolicyValidator.validateNewPassword` (same as register), not length ≥ 8 only.
3. **Gmail:** `UserEmailLookup` wraps `EmailIdentity.canonicalize`. Store `User.canonicalEmail`. Lookup: `findByCanonicalEmail` then fallback `findByEmail` (legacy rows). Register/OAuth/login/reset/OTP “already in use” use the lookup so `a.b+tag@googlemail.com` collides with `ab@gmail.com`.
4. **check-availability:** public GET must **not** call `existsByEmail`. Always `emailAvailable=true` without a user lookup. Login/phone checks unchanged. Register still returns `EMAIL_TAKEN` (same copy as today). UI `checkEmailAvailability`: any non-OK except handled 429 must **not** return true (throw `ApiRequestError`).
5. **Reset tokens:** random secret in the email URL; Mongo `_id` is not the secret; store SHA-256 hex (`BookslotClaimTokens.sha256Hex` or a tiny `PasswordResetTokens` helper in `service.users` — do not put auth tokens in the bookslot package if that mixes domains; prefer `com.panasiuk.pidkati.service.users.PasswordResetTokens` copying the sha256Hex pattern).
6. **JWT TTL:** keep **36000** (10h). Denys rejected 2h (salon owners must not re-login every 2 hours). Do **not** implement httpOnly cookies in this wave. Leave localStorage + non-httpOnly `at` cookie. Document residual XSS.
7. **Turnstile:** `app.captcha.enabled=false`; `failedAttemptsBeforeChallenge=3`; `LoginRequestDTO.captchaToken`; `TurnstileVerifier` HTTP siteverify; fail closed when enabled and verify fails/times out. UI widget only when server returns `CAPTCHA_REQUIRED` or `captchaRequired=true`.

## File map

**Create (server):**
- `src/test/java/com/panasiuk/pidkati/service/users/impl/PasswordResetServiceImplTest.java`
- `src/main/java/com/panasiuk/pidkati/service/users/DummyIdentityTiming.java` (+ test)
- `src/main/java/com/panasiuk/pidkati/service/users/UserEmailLookup.java` (+ test)
- `src/main/java/com/panasiuk/pidkati/service/users/PasswordResetTokens.java` (+ test)
- `src/main/java/com/panasiuk/pidkati/security/ratelimit/MinuteRateLimiter.java` (interface with existing `Decision`)
- `src/main/java/com/panasiuk/pidkati/security/ratelimit/HourlyRateLimiter.java` (interface)
- `src/main/java/com/panasiuk/pidkati/security/ratelimit/RedisMinuteRateLimiter.java` (+ test)
- `src/main/java/com/panasiuk/pidkati/security/ratelimit/RedisHourlyRateLimiter.java` (+ test)
- `src/main/java/com/panasiuk/pidkati/security/ratelimit/RateLimiterFactory.java`
- `src/main/java/com/panasiuk/pidkati/config/security/CaptchaProperties.java`
- `src/main/java/com/panasiuk/pidkati/service/security/TurnstileVerifier.java` (+ impl + test)

**Modify (server):** PasswordResetServiceImpl, PasswordResetToken, PasswordResetTokenRepository, AuthServiceImpl, OAuthLoginServiceImpl, User, UserRepository, EmailVerificationServiceImpl, AuthAbuseFilter, KeyedMinuteRateLimiter, KeyedHourlyRateLimiter, PaidAiRateLimiter, PhoneVerificationServiceImpl, application-prod.yml, application-dev.yml (captcha off, jwt 7200), LoginRequestDTO, AuthRestController login path for captcha error body if needed.

**Create/modify (UI):** `lib/email/emailVerificationApi.ts` + test; JWT maxAge; LoginForm Turnstile; `lib/security/httpHeaders.ts` add challenges.cloudflare.com only; `docs/CLOUDFLARE-ABUSE-PROTECTION.md`; `docs/DEPLOY-POKROKOVO-UA.md`; tick `docs/superpowers/plans/2026-12-20-cost-abuse-protection.md`; copy this plan to `docs/superpowers/plans/2026-12-20-auth-enumeration-hardening.md`.

---

### Task 1: Password reset always 200, dummy delay, register password policy

**Files:**
- Create: `src/test/java/com/panasiuk/pidkati/service/users/impl/PasswordResetServiceImplTest.java`
- Create: `src/main/java/com/panasiuk/pidkati/service/users/DummyIdentityTiming.java`
- Create: `src/test/java/com/panasiuk/pidkati/service/users/DummyIdentityTimingTest.java`
- Modify: `src/main/java/com/panasiuk/pidkati/service/users/impl/PasswordResetServiceImpl.java`
- Modify: `src/main/java/com/panasiuk/pidkati/config/users/PasswordResetProperties.java` (only if a named max-requests constant is missing — reuse `getMaxRequestsPerHour()`)

**Interfaces:**
- Consumes: `UserRepository.findByEmail` (Task 3 will swap to UserEmailLookup; this task keeps findByEmail), `PasswordEncoder`, `PasswordResetTokenRepository`, `PasswordPolicyValidator`
- Produces: `DummyIdentityTiming.padUnknownIdentity(PasswordEncoder encoder, String presentedPassword)` — runs `encoder.matches(presentedPassword, STUB_HASH)` and ignores the boolean. Stub hash constant `BCRYPT_TIMING_STUB` = `$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG` (valid bcrypt). `PasswordResetServiceImpl.requestReset` never throws for unknown or hourly-capped emails. `confirmReset` calls `PasswordPolicyValidator.validateNewPassword`.

- [ ] **Step 1: Write failing tests**

`DummyIdentityTimingTest`: `padUnknownIdentity` calls `passwordEncoder.matches(password, DummyIdentityTiming.BCRYPT_TIMING_STUB)`.

`PasswordResetServiceImplTest` (Mockito; `DummyIdentityTiming` is static — assert via `PasswordEncoder.matches`):

1. `unknownEmail_doesNotThrow_andDoesNotSaveOrEmail` — findByEmail empty; verify `dummyIdentityTiming.padUnknownIdentity(encoder, "unused")` or pad with a dummy password constant `RESET_PAD_PASSWORD = "timing-pad"` (named constant; matches is on stub not user password because request has no password — use `padUnknownIdentity(encoder, DummyIdentityTiming.RESET_PAD_SECRET)`).
2. `hourlyCapOnKnownEmail_doesNotThrow_doesNotSaveNewToken` — count >= max; verify pad; never `passwordResetEmailService.sendPasswordResetLink`.
3. `knownEmailUnderCap_savesAndEmails`.
4. `confirmReset_rejectsPasswordMissingUppercase` — expect IllegalArgumentException from policy; never save user password.
5. `confirmReset_acceptsPolicyCompliantPassword` — existing happy path with `Password1!`.

- [ ] **Step 2: Run** `mvn -q -Dtest=DummyIdentityTimingTest,PasswordResetServiceImplTest test` from server worktree. Expected FAIL (classes missing or still throws "Too many password reset requests").

- [ ] **Step 3: Implement**

```java
public final class DummyIdentityTiming {
    public static final String BCRYPT_TIMING_STUB =
        "$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG";
    public static final String RESET_PAD_SECRET = "timing-pad";

    private DummyIdentityTiming() {}

    public static void padUnknownIdentity(PasswordEncoder encoder, String presentedSecret) {
        if (encoder == null) {
            return;
        }
        encoder.matches(presentedSecret == null ? "" : presentedSecret, BCRYPT_TIMING_STUB);
    }
}
```

In `requestReset`: after normalize, if user missing or `!canResetPassword`, call `DummyIdentityTiming.padUnknownIdentity(passwordEncoder, DummyIdentityTiming.RESET_PAD_SECRET)` and return. If `recent >= max`, same pad and return (no throw). Eligible path unchanged.

`confirmReset`: replace length check with `PasswordPolicyValidator.validateNewPassword(newPassword)`.

- [ ] **Step 4: Re-run tests. Expected PASS.**

- [ ] **Step 5: Commit in server worktree:** `feat(auth): uniform password-reset responses and policy`

---

### Task 2: Dummy bcrypt on unknown login

**Files:**
- Modify: `src/test/java/com/panasiuk/pidkati/service/users/impl/AuthServiceImplTest.java`
- Modify: `src/main/java/com/panasiuk/pidkati/service/users/impl/AuthServiceImpl.java`

**Interfaces:**
- Consumes: `DummyIdentityTiming.padUnknownIdentity`, `PasswordEncoder.matches`
- Produces: unknown-user login still returns null / 401 but always runs bcrypt against the stub (or the user’s hash on a real miss).

- [ ] **Step 1: Failing test** in AuthServiceImplTest, new explicit `@Test` (not only DynamicTest): `login_unknownEmail_runsPasswordMatchesOnTimingStub`. After login with empty Optional, `verify(passwordEncoder).matches(VALID_PASSWORD, DummyIdentityTiming.BCRYPT_TIMING_STUB)` and `verify(loginAttemptThrottleService).recordFailure(...)`. Result null.

- [ ] **Step 2: Run** `mvn -q -Dtest=AuthServiceImplTest#login_unknownEmail_runsPasswordMatchesOnTimingStub test` — FAIL (no stub matches).

- [ ] **Step 3: In `login`, when `userOpt.isEmpty()`:** `DummyIdentityTiming.padUnknownIdentity(passwordEncoder, req.getPassword()); loginAttemptThrottleService.recordFailure(...); return null;` Do not skip pad for phone/login-id unknown users either (same empty Optional branch).

- [ ] **Step 4: Run AuthServiceImplTest (full class). PASS.** Fix any DynamicTest that mocked findByEmail empty without stubbing matches.

- [ ] **Step 5: Commit:** `feat(auth): dummy bcrypt on unknown login`

---

### Task 3: Gmail canonicalization on accounts

**Files:**
- Create: `src/main/java/com/panasiuk/pidkati/service/users/UserEmailLookup.java`
- Create: `src/test/java/com/panasiuk/pidkati/service/users/UserEmailLookupTest.java`
- Modify: `User.java` add `canonicalEmail`
- Modify: `UserRepository.java` add `Optional<User> findByCanonicalEmail(String canonicalEmail); boolean existsByCanonicalEmail(String canonicalEmail);`
- Modify: AuthServiceImpl register + login email branch + checkAvailability email (leave existsByEmail until Task 5)
- Modify: PasswordResetServiceImpl lookup
- Modify: OAuthLoginServiceImpl lookup + createUser stored email
- Modify: EmailVerificationServiceImpl `assertEmailAllowed` findByEmail → lookup
- Modify tests: AuthServiceImplTest, OAuthLoginServiceImplTest, PasswordResetServiceImplTest, EmailVerificationServiceImplTest, EmailIdentityTest (no behavior change)

**Interfaces:**
- Consumes: `EmailIdentity.canonicalize`
- Produces:

```java
public class UserEmailLookup {
    public Optional<User> findAccount(String rawEmail);
    public boolean taken(String rawEmail);
    public String forStorage(String rawEmail); // canonicalize; throws same as EmailIdentity
}
```

Lookup order: canonicalize (if invalid format, try trim+lower only and findByEmail; do not throw from findAccount). `findByCanonicalEmail(canonical)` then `findByEmail(canonical)` then if raw lower ≠ canonical `findByEmail(rawLower)`.

Register stores `user.setEmail(forStorage)` and `user.setCanonicalEmail(forStorage)`.

- [ ] **Step 1: Failing tests** UserEmailLookupTest:
  - `findsGmailAccountDespiteDotsAndPlus` — repo findByCanonicalEmail(`ab@gmail.com`) returns user when input `a.b+tag@googlemail.com`
  - `takenIsTrueForGooglemailAlias`
  - `forStorageStripsGmailDots`
  - `findAccountBlankReturnsEmpty` — no throw

- [ ] **Step 2: Run UserEmailLookupTest — FAIL.**

- [ ] **Step 3: Implement lookup + wire call sites. Register EMAIL_TAKEN uses `userEmailLookup.taken(email)`. Login uses `findAccount`. Reset uses `findAccount`. OAuth uses `findAccount` / `forStorage`. OTP already-in-use uses `findAccount`.**

- [ ] **Step 4: Run** `UserEmailLookupTest,AuthServiceImplTest,OAuthLoginServiceImplTest,PasswordResetServiceImplTest,EmailVerificationServiceImplTest,EmailIdentityTest`. PASS.

- [ ] **Step 5: Commit:** `feat(auth): canonicalize Gmail identity on accounts`

---

### Task 4: Redis-backed minute and hourly auth buckets

**Files:**
- Create interfaces + Redis implementations + tests listed in file map
- Modify: `KeyedMinuteRateLimiter` implements `MinuteRateLimiter`
- Modify: `KeyedHourlyRateLimiter` implements `HourlyRateLimiter`
- Modify: `RateLimiterFactory` `@Component` — if `RedisTemplate` non-null, return Redis wrappers with key prefix `auth-rl:min:` / `auth-rl:hr:`; else in-memory
- Modify: AuthAbuseFilter to take `RateLimiterFactory` (or prebuilt limiters) instead of `new KeyedMinuteRateLimiter` in constructor — **keep AuthAbuseFilterTest working** by allowing constructor `(DeviceUtils, AppRateLimitProperties, Clock)` to use in-memory factory
- Modify: EmailVerificationServiceImpl, PhoneVerificationServiceImpl, PaidAiRateLimiter to take HourlyRateLimiter from factory
- Modify comments on AppRateLimitProperties / ClientIpProperties / Keyed* : replica story

**Replica story (put in class javadoc of RateLimiterFactory):** One Railway API replica is enough for in-memory; implement Redis anyway so a second replica shares counters. Same `REDIS_URL` as bookings.

**Fail closed:** Redis `tryAcquire` / `check` on connection errors: minute limiter returns `Decision(false, 1)`; hourly throws `RateLimitedException(1)`. Log warn. Tests: mock RedisTemplate opsForValue to throw → denied.

**Redis algorithm:** `INCR` key `prefix+bucket+":"+key+":"+windowId`; `EXPIRE` on first increment (`INCR==1`). Minute window id = `epochMs / 60_000`. Hour window id = `epochMs / 3_600_000`. Named constants `WINDOW_MS`, `HOUR_MS`.

- [ ] **Step 1: Tests** RedisMinuteRateLimiterTest: allow then deny over max; Redis exception → not allowed. RedisHourlyRateLimiterTest: over max throws RateLimitedException; Redis exception throws RateLimitedException. Keep KeyedMinuteRateLimiterTest passing.

- [ ] **Step 2: Run those tests — FAIL (classes missing).**

- [ ] **Step 3: Implement Redis limiters + factory + wire AuthAbuseFilter and hourly call sites. AuthAbuseFilterTest must still construct `new AuthAbuseFilter(deviceUtils, properties, clock)`.**

- [ ] **Step 4: Run** `RedisMinuteRateLimiterTest,RedisHourlyRateLimiterTest,KeyedMinuteRateLimiterTest,AuthAbuseFilterTest,EmailVerificationServiceImplTest,PhoneVerificationServiceImplTest,PaidAiRateLimiterTest`. PASS.

- [ ] **Step 5: Commit:** `feat(auth): Redis shared rate-limit buckets fail closed`

---

### Task 5: Public check-availability is not an email oracle

**Files:**
- Modify: `AuthServiceImpl.checkAvailability` — if email param present, set `emailAvailable = true` without repository or cache email lookup
- Modify: AuthServiceImpl tests for checkAvailability if any; add `@Test checkAvailability_doesNotQueryUserRepositoryForEmail`
- Modify: `bookslot_ui` `lib/email/emailVerificationApi.ts` — `if (!res.ok) throw await parseError-equivalent ApiRequestError` (reuse 429 parser for all errors)
- Modify: `lib/email/emailVerificationApi.test.ts` — 500 does not resolve true; 200 `{emailAvailable:false}` still false

**Interfaces:** RegisterForm may keep calling checkEmailAvailability; with server always true, live “taken” comes from register `EMAIL_TAKEN` only. Do not add a new public boolean.

- [ ] **Step 1: Failing tests** server + UI as above.

- [ ] **Step 2: Run tests — FAIL.**

- [ ] **Step 3: Implement.**

- [ ] **Step 4: PASS.** Also run `lib/auth/registerFieldErrors.test.ts`.

- [ ] **Step 5: Commit server** `fix(auth): stop email existence oracle on check-availability` **and UI** `fix(auth): do not treat availability errors as free email`

---

### Task 6: Hash password-reset tokens at rest

**Files:**
- Create: `PasswordResetTokens.java` + test (`sha256` not equal to raw; lookup uses hash)
- Modify: `PasswordResetToken` — `@Id String id` (Mongo ObjectId/UUID), `String tokenHash` indexed unique, remove plaintext token as id
- Modify: repository `Optional<PasswordResetToken> findByTokenHashAndConsumedFalse(String tokenHash);` remove `findByTokenAndConsumedFalse`
- Modify: PasswordResetServiceImpl create + confirm
- Modify: PasswordResetServiceImplTest

**Interfaces:** Email still receives **raw** UUID/hex. DB stores hash only.

- [ ] **Step 1: Failing tests** `confirmReset_looksUpSha256HashNotRaw`; `savedToken_hasHashNotRawSecret`.

- [ ] **Step 2: Run — FAIL.**

- [ ] **Step 3: Implement.** `tokenHash = PasswordResetTokens.sha256Hex(raw)`. Generate raw via `UUID.randomUUID().toString()`.

- [ ] **Step 4: PASS PasswordResetServiceImplTest, PasswordResetTokensTest.**

- [ ] **Step 5: Commit:** `feat(auth): store hashed password-reset tokens`

---

### Task 7: Shorter JWT TTL (not httpOnly cookie)

**Files:**
- Modify: `application-prod.yml` and default in jwt config class if any: `${JWT_TTL_SECONDS:7200}`
- Modify: `application-dev.yml` same if it sets 36000
- Modify: `bookslot_ui/lib/auth/authSession.ts` `setAuthCookie(token, maxAgeSeconds = 7200)`
- Modify: `authSession.test.ts` if max-age asserted
- Modify: `docs/CLOUDFLARE-ABUSE-PROTECTION.md` short **JWT / XSS** section: token remains in localStorage; XSS can still steal it; TTL is 2 hours; httpOnly cookie deferred because API is Bearer + cross-subdomain + client JWT claims. CSP not tightened (Maps).

- [ ] **Step 1: Tests** — grep-based or config test if one exists; UI test that default maxAge is 7200 if you currently assert 36000. If no test exists, add `authSession.test.ts` expectation on cookie string containing `Max-Age=7200`.

- [ ] **Step 2–4: TDD then implement.**

- [ ] **Step 5: Commit server + UI:** `fix(auth): shorten JWT TTL to 2 hours`

---

### Task 8: Turnstile after N login failures (default off)

**Files:**
- Create CaptchaProperties `prefix = app.captcha`: `enabled=false`, `siteKey`, `secret`, `failedAttemptsBeforeChallenge=3`, `verifyUrl=https://challenges.cloudflare.com/turnstile/v0/siteverify`
- Create `TurnstileVerifier` interface + `TurnstileVerifierImpl` + test (mock HTTP)
- Create `LoginCaptchaGate` (testable): given enabled, failedAttempts, token → either allow, throw requiring captcha, or invalid captcha
- Modify LoginAttemptThrottleService to expose `failedAttempts(request, identifier)` or return count from repository (package-private helper OK if tested via LoginCaptchaGate with injected count)
- Modify AuthServiceImpl.login: if captcha enabled and attempts >= N and (token blank or verify false) → throw dedicated `CaptchaRequiredException` / `CaptchaFailedException`
- Modify GlobalExceptionHandler → 401 JSON `{ errorCode: "CAPTCHA_REQUIRED" or "CAPTCHA_FAILED", captchaRequired: true }` — do not leak whether the password would have worked
- YAML: `app.captcha.enabled: ${CAPTCHA_ENABLED:false}`
- UI: LoginForm shows Turnstile when last response has captchaRequired; send `captchaToken`; CSP add `https://challenges.cloudflare.com` to script-src and frame-src
- Do not add CF WAF challenge on login

When `enabled=false`, skip all captcha (tests keep current login behavior).

- [ ] **Step 1: TurnstileVerifierImplTest** verify false on HTTP error; true on `success:true`. LoginCaptchaGateTest: disabled always allow; enabled below N allow without token; enabled at N without token require; enabled at N bad token fail.

- [ ] **Step 2: FAIL then implement.**

- [ ] **Step 3: UI test** for mapping captchaRequired (small helper `lib/auth/loginCaptcha.ts` rather than bloating LoginForm).

- [ ] **Step 4: Run server captcha tests + LoginAttemptThrottleServiceImplTest + AuthServiceImplTest + UI vitest for helper + httpHeaders.test.ts (CSP contains challenges.cloudflare.com). PASS.**

- [ ] **Step 5: Commit:** `feat(auth): optional Turnstile after login failures`

---

### Task 9: Docs — DEPLOY pointer, WAF table, tick shipped plans

**Files (UI worktree):**
- `docs/CLOUDFLARE-ABUSE-PROTECTION.md` — WAF table matches Denys dashboard: **2 POST / 10s / IP** on paid paths + login rate limit; **Managed Challenge** on those POSTs **except login**; Stripe skip **First** (rate limit / managed / Super Bot Fight). Keep app bucket numbers as app-side. Mark Turnstile as implemented behind flag default off. Keep owner emails as not coded.
- `docs/DEPLOY-POKROKOVO-UA.md` — after Redis step: Spring prod uses **`REDIS_URL`** (not only host/port/password). Link to `docs/CLOUDFLARE-ABUSE-PROTECTION.md`. Note orange-cloud `api`, `APP_CLIENT_IP_TRUST_CLOUDFLARE_HEADERS=true` (already ops-done). Replica: one instance OK; Redis counters ready for two.
- `docs/superpowers/plans/2026-12-20-cost-abuse-protection.md` — mark shipped task checkboxes `[x]`.
- Copy store plan to `docs/superpowers/plans/2026-12-20-auth-enumeration-hardening.md`.

No exploit recipes. No Account IDs / secrets.

- [ ] **Step 1:** Docs-only; no unit test required.

- [ ] **Step 2:** Commit UI: `docs: align Cloudflare WAF table and Redis deploy pointer`

---

## Test commands (after all tasks)

Server worktree:

```bash
mvn -q -Dtest=PasswordResetServiceImplTest,DummyIdentityTimingTest,AuthServiceImplTest,UserEmailLookupTest,OAuthLoginServiceImplTest,EmailVerificationServiceImplTest,EmailIdentityTest,RedisMinuteRateLimiterTest,RedisHourlyRateLimiterTest,KeyedMinuteRateLimiterTest,AuthAbuseFilterTest,PhoneVerificationServiceImplTest,PaidAiRateLimiterTest,PasswordResetTokensTest,TurnstileVerifierImplTest,LoginCaptchaGateTest,LoginAttemptThrottleServiceImplTest,AuthRestControllerTest test
```

UI worktree:

```bash
npx vitest run lib/email/emailVerificationApi.test.ts lib/auth/authSession.test.ts lib/auth/registerFieldErrors.test.ts lib/security/httpHeaders.test.ts
```

(Include any new Turnstile helper test file.)

## Out of scope

- Railway CF IP trust (done)
- Login/reset owner notice emails
- httpOnly JWT cookie migration
- Tightening CSP unsafe-inline/eval
- Cloudflare Managed Challenge on login
- Merging PRs
