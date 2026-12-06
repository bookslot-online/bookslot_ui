# Task 3 report: Server new-booking notifier (email + SMS policy)

**Status:** DONE  
**Branch:** `feat/signup-phone-booking-alerts` (bookslot_server)  
**Commit:** `748ed867d043e7f398ff4dc479cd33957a1ce424` — `feat: email admin on new public booking with sms fallback policy`  
**Date:** 2026-12-06

## What shipped

- After public `requestReservation` save, `BookslotNewBookingNotifier.notifyOwner` emails the workspace owner (`ownerUserId` → `User.login`). Guest is never notified. Failures are caught; booking stays PENDING.
- Email: Velocity `templates/email/new-booking.html` + `EmailTemplateService.generateNewBooking`, i18n `newBooking.*` keys, CTA `{frontendUrl}/admin/calendar?event={id}&at={startsAt ISO}&filter=pending`.
- SMS: `TransactionalSmsService` only when `app.notifications.sms.enabled=true` (default **false** in `application.yml` and test yml), verified admin phone, and (no push sub **or** push send failed). Body `newBooking.sms` with `{service} {date} {time} {link}`; date/time `dd.MM` / `HH:mm` in owner `zoneId` or UTC.
- `BookslotPushSender` + `StubBookslotPushSender` (no subscriptions / skipped send) for Task 4.
- Idempotency: `BookslotReservation.adminNotifiedAt` set after notify completes without throwing (email errors swallowed inside notifier).

## TDD evidence

### RED (before production types)

`mvn -o -DskipTests compile test-compile` failed:

```
cannot find symbol class BookslotNotificationProperties
cannot find symbol class BookslotPushSender
cannot find symbol class BookslotNewBookingNotifier
```

in `BookslotNewBookingNotifierTest` and `BookslotReservationServiceTest`.

### GREEN

```
BookslotNewBookingNotifierTest     Tests run: 7, Failures: 0
BookslotReservationServiceTest     Tests run: 8, Failures: 0  (includes requestReservation_succeedsWhenNotifierThrows)
AuthServiceImplTest                Tests run: 35, Failures: 0
BookslotEmailBrandTest#htmlTemplatesHaveBookslotBrandAndNoSushiboss  Tests run: 1, Failures: 0
Tests run: 51, Failures: 0  BUILD SUCCESS
```

Covered: notifier throw does not fail booking; email to owner; SMS skipped when flag off / no phone / push succeeds; SMS sent when flag on + phone + no push sub.

## Concerns

- `StubBookslotPushSender` must be replaced (not a second `@Component`) in Task 4 or Spring will have two `BookslotPushSender` beans.
- `adminNotifiedAt` is set even if email/SMS/push all skipped (e.g. missing owner), so a later owner bind will not retry notify.
- Calendar `at=` query uses raw Instant ISO (colons unencoded), matching the spec.
- `BookslotEmailBrandTest.fromDefaultsAreBookslot` still fails independently (`EmailServiceImpl` has no `noreply@bookslot.online` string); not part of this task.

## Review fix (Important findings)

**Commit:** `198697a` — `fix: notify idempotency and sms fallback after push`

- `adminNotifiedAt` is set only after the owner is resolved. Missing/blank owner skips notify and does **not** stamp the flag.
- SMS fallback uses **one** `hasActiveSubscription` check plus the push send result. `sendPush` no longer re-checks the subscription (avoids SMS after a successful push).
- Kept the existing `StubBookslotPushSender` bean; no second `BookslotPushSender`.

### TDD

RED (`notifyOwner_doesNotSetAdminNotifiedAtWhenOwnerMissing`, `notifyOwner_sendsSmsWhenPushSendFailed` / single subscription check):

```
BookslotNewBookingNotifierTest     Tests run: 9, Failures: 3
BookslotReservationServiceTest     Tests run: 8, Failures: 0
Tests run: 17, Failures: 3  BUILD FAILURE
```

- missing owner → `adminNotifiedAt` was set (`expected: <null>`)
- `hasActiveSubscription` wanted 1 time, was 2 times (send + post-send re-check)

GREEN:

Command: `/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn` -o -Dtest=BookslotNewBookingNotifierTest,BookslotReservationServiceTest test

```
[INFO] Running com.panasiuk.pidkati.service.bookslot.BookslotNewBookingNotifierTest
[INFO] Tests run: 9, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 0.713 s -- in com.panasiuk.pidkati.service.bookslot.BookslotNewBookingNotifierTest
[INFO] Running com.panasiuk.pidkati.service.bookslot.BookslotReservationServiceTest
[INFO] Tests run: 8, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 0.193 s -- in com.panasiuk.pidkati.service.bookslot.BookslotReservationServiceTest
[INFO] Tests run: 17, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
```

Covered: missing owner does not set `adminNotifiedAt`; push send failed → SMS sent (flag on + phone); one subscription check.
