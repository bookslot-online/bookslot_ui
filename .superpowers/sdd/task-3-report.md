# Task 3 report: Phone send + public hourly limiter use unified 429

**Status:** done  
**Commits:** none  
**Tests:** `mvn -o -Dtest=GlobalExceptionHandlerTest,BookslotContentReportServiceTest,BookslotPrivacyDeletionServiceTest,PhoneVerificationServiceImplTest test` — **33 tests, 0 failures** (BUILD SUCCESS)

## What changed

- `PhoneVerificationServiceImpl.assertSendAllowed` throws `ResendCooldownException` (cooldown) and `PhoneSendRateLimitException(3600)` (hourly cap) instead of `IllegalStateException` (HTTP 400).
- New `PhoneSendRateLimitException` (mirrors email) and `RateLimitedException`.
- `GlobalExceptionHandler` maps those **before** generic `IllegalStateException` to 429 + `Retry-After`: `PHONE_SEND_RATE_LIMIT`, `RATE_LIMITED`.
- `KeyedHourlyRateLimiter` throws `RateLimitedException` with seconds until the oldest hit leaves the 1-hour window (no more `ResponseStatusException` / `errorCode=rate_limited`).

## Concerns

- Phone hourly retry is a **fixed 3600s**, not computed from the oldest send in the rolling window (email send does compute). Followed the task brief.
- Other tests still stub `ResponseStatusException(..., "rate_limited")` on mocked collaborators (`BookslotSecurityAuditServiceTest`, `BookslotAdminTreatmentServiceTest`); those paths do not go through `KeyedHourlyRateLimiter`.
