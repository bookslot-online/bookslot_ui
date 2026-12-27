# Two-Way Bookslot Calendar Sync Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Two-way sync on the dedicated Bookslot calendar: visits stay Bookslot-owned and phone-read-only; foreign events become Busy; CalDAV PUT/DELETE and Google `events.watch` are secured by the book.

**Architecture:** Shared `ExternalBusyService` upserts `BLOCKED` rows and occupies only free ticks. CalDAV writes call it after ICS parse. Google webhook authenticates a channel secret then incrementally lists events. Publisher emits `KIND=VISIT|BUSY` so inbound processing can refuse visit mutation and re-push.

**Tech Stack:** Spring Boot 3.5.5, Java 25, MongoDB, RestTemplate, BCrypt, JUnit 5, Mockito; Next.js, vitest. No ical4j, no Google Calendar Java client.

**Spec:** `bookslot_ui/docs/superpowers/specs/2026-12-27-admin-calendar-two-way-sync-design.md`

**Repos:** Server in `bookslot_server`. UI in `bookslot_ui`. Do not commit unrelated statistics docs.

## Global Constraints

- Dedicated Bookslot Google calendar and Bookslot CalDAV collection only; no other calendars.
- Visits (non-`BLOCKED`) are phone-read-only: CalDAV PUT/DELETE on visit UID → `403`; Google visit changes → ignore Mongo visit, re-push Bookslot.
- Foreign events → `BLOCKED` with `calendarOrigin=EXTERNAL`.
- Recurrence: expand in now−90d … now+400d into separate `BLOCKED` rows sharing `recurrenceMasterUid`.
- Busy overlapping a visit: save Busy; never steal visit occupancy ticks.
- Google scope string exactly `https://www.googleapis.com/auth/calendar.app.created` (do not silently use full `calendar`).
- OAuth calendar state: stored nonce, TTL ≤ 10 minutes, single use.
- STAFF cannot issue/rotate CalDAV token or Google start/disconnect (`403`).
- Disconnect Google: stop watch, clear tokens; keep `EXTERNAL` Busy rows.
- Webhook: HTTPS URL from config only; channel token hashed; constant-time compare; notification is not event truth.
- CalDAV max body 256 KiB (413); rate-limit `/caldav/**` before BCrypt; dummy hash on unknown workspace; same 401 for unknown workspace / wrong user / wrong password.
- Imported Busy duration: min 1 minute, max 7 days.
- Busy title max 200 chars, control chars stripped.
- External sync must not fail reservation HTTP.
- GET connection DTO never includes secrets, hashes, syncToken, or channel token.
- Maven: `/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn` with `-o` when possible.
- TDD: failing test first. Server tests: `mvn -o -Dtest=ClassName test`. UI: `npx vitest run <file>`.

## File map

**Server create**

- `src/main/java/com/panasiuk/pidkati/model/bookslot/CalendarOrigin.java`
- `src/main/java/com/panasiuk/pidkati/model/bookslot/ExternalCalendarSource.java`
- `src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/CalendarEventKind.java`
- `src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/IcsParser.java`
- `src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/ParsedIcsEvent.java`
- `src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/RecurrenceExpander.java`
- `src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/BusyTitleSanitizer.java`
- `src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/SlotOccupancyWriter.java`
- `src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/ExternalBusyService.java`
- `src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/GoogleCalendarWatchService.java`
- `src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/GoogleCalendarInboundSync.java`
- `src/main/java/com/panasiuk/pidkati/controller/bookslot/calendar/GoogleCalendarWatchController.java`

**Server modify**

- `BookslotReservation.java` — origin/uid/source/master fields + compound index
- `BookslotCalendarConnection.java` — syncToken, watch fields, oauth issuedAt; exclude secrets from toString
- `BookslotReservationRepository.java` — find by external uid / master
- `BookslotSlotOccupancyRepository.java` — exists + find ticks
- `CalendarEvent.java` / `CalendarEventMapper.java` / `IcsSerializer.java` — kind + categories
- `CaldavService.java` / `CaldavFilter.java` / `CaldavXml.java` — PUT/DELETE, Allow, privileges
- `CalendarTokenService.java` — dummy matches
- `AuthAbuseFilter.java` / `AppRateLimitProperties.java` — CalDAV + webhook buckets
- `PublicEndpointPolicy.java` — webhook public + CSRF ignore
- `CalendarConnectionService.java` — scope, TTL state, calendar-manager guard
- `BookslotWorkspaceGuard.java` — `assertCanManageCalendarIntegrations`
- `GoogleCalendarProperties.java` / yml — `watchUrl`
- `GoogleCalendarClient.java` — watch/stop/list/eventJson private props
- `GoogleCalendarOAuthService.java` — start watch after connect; disconnect stop; TTL state
- `GoogleCalendarPublisher.java` — kind in JSON via client
- `BookslotAdminCalendarRestController.java` — PreAuthorize already roles; guard does STAFF deny
- matching tests

**UI modify**

- `lib/i18n/bookslotTranslations.ts` + test — two-way hint on all `APP_LOCALES`
- `components/admin/AdminIntegrations.tsx` — show hint
- `lib/bookslot/calendarEventSummary.ts` — already uses `guestGivenName` for Busy (external title lands there)

---

### Task 1: Persistence + event kind

**Files:**

- Create: `bookslot_server/src/main/java/com/panasiuk/pidkati/model/bookslot/CalendarOrigin.java`
- Create: `bookslot_server/src/main/java/com/panasiuk/pidkati/model/bookslot/ExternalCalendarSource.java`
- Create: `bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/CalendarEventKind.java`
- Modify: `BookslotReservation.java`
- Modify: `BookslotCalendarConnection.java`
- Modify: `BookslotReservationRepository.java`
- Modify: `CalendarEvent.java`
- Modify: `CalendarEventMapper.java`
- Test: `CalendarEventMapperTest.java`

**Interfaces:**

- Produces: `CalendarOrigin.BOOKSLOT|EXTERNAL`; `ExternalCalendarSource.NONE|CALDAV|GOOGLE`; `CalendarEventKind.VISIT|BUSY`
- `CalendarEvent` last component before omitted stays; add `CalendarEventKind kind` after `timeZone`
- Mapper: `BLOCKED` → kind `BUSY`; other non-cancelled → `VISIT`
- Reservation defaults: `calendarOrigin=BOOKSLOT`, `externalSource=NONE`
- Connection: `googleSyncToken`, `googleChannelId`, `googleResourceId`, `googleChannelTokenHash`, `googleChannelExpiration`, `googleOauthStateIssuedAt`
- `@ToString(exclude=…)` add `googleSyncToken`, `googleChannelTokenHash`
- `@CompoundIndex(name = "workspace_external_event", def = "{ 'workspaceId': 1, 'externalSource': 1, 'externalEventUid': 1, 'startsAt': 1 }", unique = true, partialFilter = "{ 'externalEventUid': { $type: 'string' } }")` — if Spring Data version rejects `partialFilter`, unique index without partial is acceptable **only** if `externalEventUid` is omitted (null) on visits so Mongo sparse uniqueness works; visits must not set `externalEventUid`
- Repository: `List<BookslotReservation> findByWorkspaceIdAndExternalSourceAndExternalEventUid(String workspaceId, ExternalCalendarSource source, String externalEventUid);` and `List<BookslotReservation> findByWorkspaceIdAndRecurrenceMasterUid(String workspaceId, String recurrenceMasterUid);`

Work from: `bookslot_server`.

- [ ] **Step 1: Write failing mapper tests**

```java
@Test
void blockedMapsToBusyKind() {
    BookslotReservation r = new BookslotReservation()
            .setId("res_b")
            .setStatus(BookslotReservationStatus.BLOCKED)
            .setStartsAt(Instant.parse("2026-12-26T10:00:00Z"))
            .setGuestGivenName("Lunch");
    CalendarEvent event = CalendarEventMapper.toEvent(r, "UTC");
    assertEquals(CalendarEventKind.BUSY, event.kind());
    assertEquals("Lunch", event.summary());
}

@Test
void confirmedMapsToVisitKind() {
    BookslotReservation r = new BookslotReservation()
            .setId("res_1")
            .setStatus(BookslotReservationStatus.CONFIRMED)
            .setStartsAt(Instant.parse("2026-12-26T10:00:00Z"))
            .setGuestGivenName("Anna")
            .setTreatmentSnapshot(new ReservationTreatmentSnapshot()
                    .setDurationMinutes(30)
                    .setTitlesByLocale(Map.of("en", "Cut")));
    assertEquals(CalendarEventKind.VISIT, CalendarEventMapper.toEvent(r, "UTC").kind());
}
```

- [ ] **Step 2: Run** `"/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn" -o -Dtest=CalendarEventMapperTest#blockedMapsToBusyKind test`  
  Expected: FAIL compile (`kind()` missing).

- [ ] **Step 3: Add enums, reservation/connection fields, extend `CalendarEvent` record, map kind. Keep existing mapper tests passing. Default origin BOOKSLOT / source NONE via field initializers.**

- [ ] **Step 4: Run** `-Dtest=CalendarEventMapperTest test` Expected: PASS.

- [ ] **Step 5: Commit** `feat: tag calendar events as visit or busy`

---

### Task 2: ICS parse, KIND on the wire, title sanitizer

**Files:**

- Create: `IcsParser.java`, `ParsedIcsEvent.java`, `BusyTitleSanitizer.java` under `service/bookslot/calendar/`
- Modify: `IcsSerializer.java`
- Test: `IcsParserTest.java`, `IcsSerializerTest.java`, `BusyTitleSanitizerTest.java`

**Interfaces:**

- `ParsedIcsEvent(String uid, Instant dtStart, Instant dtEnd, String summary, CalendarEventKind kind, String rrule, Set<String> exdates, boolean allDay, String recurrenceId)`
- `IcsParser.parseFirstVevent(String ics)` → `ParsedIcsEvent` or null; reject >1 VEVENT with `IllegalArgumentException("too_many_vevents")`
- Kind: `X-BOOKSLOT-KIND:VISIT` or `BUSY`; missing kind → null kind (treat as foreign Busy later)
- `BusyTitleSanitizer.sanitize(String raw)`: strip ISO control chars, trim, max 200; blank → `"Busy"`
- Serializer: after SUMMARY, emit `CATEGORIES:BOOKSLOT-VISIT` or `BOOKSLOT-BUSY` and `X-BOOKSLOT-KIND:VISIT|BUSY`
- Parse DTSTART/DTEND UTC `yyyyMMdd'T'HHmmss'Z'` and all-day `yyyyMMdd` (allDay true; dtEnd exclusive date as now)

Work from: `bookslot_server`.

- [ ] **Step 1: Failing tests**

```java
@Test
void sanitizerTruncatesAndStripsControls() {
    String longTitle = "a".repeat(250);
    assertEquals(200, BusyTitleSanitizer.sanitize(longTitle).length());
    assertEquals("Busy", BusyTitleSanitizer.sanitize("  \n\t  "));
    assertEquals("Lunch", BusyTitleSanitizer.sanitize("Lun\u0001ch"));
}

@Test
void serializerWritesBusyKind() {
    CalendarEvent event = new CalendarEvent(
            "uid-1", Instant.parse("2026-12-26T10:00:00Z"), Instant.parse("2026-12-26T11:00:00Z"),
            "Lunch", "Busy", "CONFIRMED", "UTC", false, CalendarEventKind.BUSY);
    String ics = IcsSerializer.serialize(event);
    assertTrue(ics.contains("X-BOOKSLOT-KIND:BUSY"));
    assertTrue(ics.contains("CATEGORIES:BOOKSLOT-BUSY"));
}

@Test
void parserReadsUidTimesSummaryAndKind() {
    String ics = "BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:phone-1\r\n"
            + "DTSTART:20261226T100000Z\r\nDTEND:20261226T110000Z\r\nSUMMARY:Lunch\r\nEND:VEVENT\r\nEND:VCALENDAR";
    ParsedIcsEvent parsed = IcsParser.parseFirstVevent(ics);
    assertEquals("phone-1", parsed.uid());
    assertEquals(Instant.parse("2026-12-26T10:00:00Z"), parsed.dtStart());
    assertEquals(Instant.parse("2026-12-26T11:00:00Z"), parsed.dtEnd());
    assertEquals("Lunch", parsed.summary());
    assertNull(parsed.kind());
}
```

Unfold ICS lines (space/tab continuation). Unescape `\\n \\, \\;`. No XML.

- [ ] **Step 2: Run tests, expect FAIL.**

- [ ] **Step 3: Implement sanitizer, serializer fields, parser. Do not add ical4j.**

- [ ] **Step 4: Run the three test classes. PASS.**

- [ ] **Step 5: Commit** `feat: parse ICS busy events and emit kind markers`

---

### Task 3: Recurrence expander

**Files:**

- Create: `RecurrenceExpander.java`
- Test: `RecurrenceExpanderTest.java`

**Interfaces:**

- `record Occurrence(Instant start, Instant end)`
- `RecurrenceExpander.expand(ParsedIcsEvent event, Instant windowStart, Instant windowEnd)`
- No RRULE → single occurrence if it overlaps window (end exclusive overlap: `start < windowEnd && end > windowStart`)
- Support `FREQ=DAILY` and `FREQ=WEEKLY` with `INTERVAL` (default 1), `COUNT`, `UNTIL` (inclusive UTC), `BYDAY` (MO..SU) for WEEKLY, `EXDATE` from event
- Duration = `dtEnd-dtStart` (min 1 minute)
- All-day: each local date in workspace is **not** this class’s job; parser sets instants; expander uses those instants
- Cap: if expansion would exceed 500 instances, stop at 500
- Ignore unknown FREQ: return empty list (caller will 403)

Work from: `bookslot_server`.

- [ ] **Step 1: Failing test** — daily 3 days, interval 1, window covering all three; weekly BYDAY=MO; EXDATE skips one day.

```java
@Test
void expandsDailyCountThree() {
    ParsedIcsEvent event = new ParsedIcsEvent(
            "series-1",
            Instant.parse("2026-12-01T12:00:00Z"),
            Instant.parse("2026-12-01T13:00:00Z"),
            "Lunch",
            null,
            "FREQ=DAILY;COUNT=3",
            Set.of(),
            false,
            null);
    List<Occurrence> items = RecurrenceExpander.expand(
            event,
            Instant.parse("2026-11-01T00:00:00Z"),
            Instant.parse("2027-01-01T00:00:00Z"));
    assertEquals(3, items.size());
    assertEquals(Instant.parse("2026-12-03T12:00:00Z"), items.get(2).start());
}
```

- [ ] **Step 2: Run, FAIL.**

- [ ] **Step 3: Implement expander (java.time only).**

- [ ] **Step 4: PASS.**

- [ ] **Step 5: Commit** `feat: expand calendar RRULE into busy instances`

---

### Task 4: Occupy only free ticks for Busy

**Files:**

- Create: `SlotOccupancyWriter.java`
- Modify: `BookslotSlotOccupancyRepository.java`
- Modify: `BookslotReservationService.occupy` to delegate visit occupy to writer `occupyExclusive` **or** leave visit occupy as-is and only use writer for Busy — prefer writer with two methods to avoid duplicating tick loops
- Test: `SlotOccupancyWriterTest.java` (Spring-less: mock repository)

**Interfaces:**

- `void occupyExclusive(String workspaceId, String reservationId, Instant startsAt, int durationMinutes, int bufferMinutes)` — current behavior: save all ticks, on `DuplicateKeyException` deleteByReservationId and throw `ResponseStatusException(CONFLICT, "slot_conflict")`
- `void occupyFreeTicks(String workspaceId, String reservationId, Instant startsAt, int durationMinutes)` — delete existing ticks for this reservationId first; for each tick, if `existsByWorkspaceIdAndSlotStart` skip; else save; catch DuplicateKeyException per tick and skip
- Repository add: `boolean existsByWorkspaceIdAndSlotStart(String workspaceId, Instant slotStart);`

Use existing `BookslotSlotOccupancy.ticks` / `occupiedMinutes`.

Work from: `bookslot_server`.

- [ ] **Step 1: Failing test** — when exists returns true for one of two ticks, only the free tick is saved; exclusive still throws on duplicate.

- [ ] **Step 2: FAIL.**

- [ ] **Step 3: Implement writer; switch `BookslotReservationService.occupy` to `occupyExclusive`. Keep existing reservation conflict tests green.**

- [ ] **Step 4: `mvn -o -Dtest=SlotOccupancyWriterTest,BookslotReservationServiceTest test` PASS.**

- [ ] **Step 5: Commit** `feat: let busy occupy only free slot ticks`

---

### Task 5: ExternalBusyService

**Files:**

- Create: `ExternalBusyService.java`
- Test: `ExternalBusyServiceTest.java`
- Modify: `BookslotReservationService.createBusyBlocks` remains for admin BOOKSLOT busy (unchanged origin)

**Interfaces:**

```java
public final class ExternalBusyService {
    public static final Duration WINDOW_PAST = Duration.ofDays(90);
    public static final Duration WINDOW_FUTURE = Duration.ofDays(400);
    public static final Duration MAX_EVENT = Duration.ofDays(7);

    public void putFromCalDav(String workspaceId, String icsBody, Clock clock);
    public void deleteFromCalDav(String workspaceId, String uid);
    public void applyGoogleEvent(String workspaceId, JsonNode event, Clock clock);
}
```

Rules for `putFromCalDav`:

1. Parse ICS; too many vevents / bad ICS → throw `ResponseStatusException(UNSUPPORTED_MEDIA_TYPE or BAD_REQUEST)` mapped by CalDAV to 415/403 later — use `IllegalArgumentException` with codes `too_many_vevents`, `ics_invalid`, `duration_invalid`, `rrule_unsupported` so CalDAV maps them.
2. If kind is VISIT **or** uid equals `reservation-{id}@bookslot` where id exists and status ≠ BLOCKED → throw `VisitWriteForbiddenException` (unchecked, package-private).
3. Duration < 1 min or > 7 days → `duration_invalid`.
4. Expand RRULE in window around `clock.instant()`.
5. Upsert: load existing by workspace+CALDAV+uid; replace instance set: delete rows whose startsAt not in new set; for each occurrence upsert row:
   - id: existing or `rsv_` + 12 hex
   - status BLOCKED, origin EXTERNAL, source CALDAV, externalEventUid=uid, recurrenceMasterUid=uid if rrule else null, guestGivenName=sanitized summary, startsAt=occurrence.start, treatmentSnapshot durationMinutes from occurrence
6. `occupyFreeTicks` for each instance; never `occupyExclusive`.
7. Overlap with confirmed visit must **not** throw.

`deleteFromCalDav`: if uid maps to non-BLOCKED visit → `VisitWriteForbiddenException`. Else delete all with that externalEventUid or recurrenceMasterUid, `occupancyRepository.deleteByReservationId` each.

Google apply is stub throwing `UnsupportedOperationException` until Task 9 — **do not stub**. Implement Google apply in Task 9. This task CalDAV only.

Work from: `bookslot_server`.

- [ ] **Step 1: Tests** — put lunch creates BLOCKED EXTERNAL; put visit uid 403 exception; overlap confirmed does not throw and visit unchanged; delete busy removes row; delete visit uid forbidden.

- [ ] **Step 2: FAIL.**

- [ ] **Step 3: Implement CalDAV put/delete. Inject reservation repo, occupancy writer, workspace repo (tz unused if instants UTC).**

- [ ] **Step 4: PASS `ExternalBusyServiceTest`.**

- [ ] **Step 5: Commit** `feat: upsert external CalDAV busy without mutating visits`

---

### Task 6: CalDAV PUT/DELETE + body cap

**Files:**

- Modify: `CaldavService.java` (`ALLOW_HEADER` include PUT, DELETE; `handle` PUT/DELETE after auth; `isWrite` no longer includes PUT/DELETE)
- Modify: `CaldavFilter.java` — if `Content-Length` > 262144 or actual bytes exceed 262144 → 413 without calling service. Read with cap.
- Modify: `CaldavXml.java` if needed for privilege set
- Test: `CaldavServiceTest.java`, `CaldavControllerTest.java`, `CaldavFilterTest.java` (body cap)

**Interfaces:**

- PUT after auth: `externalBusyService.putFromCalDav`; VisitWriteForbidden → `writeDisabled()` 403; duration/ics errors → 403 with `write_disabled` or 415 for too_many/not calendar
- DELETE: uid from path; `deleteFromCalDav`
- OPTIONS Allow includes PUT, DELETE
- PROPFIND calendar: include `current-user-privilege-set` with write-content + unbind for collection (visits still 403 on PUT)

Work from: `bookslot_server`.

- [ ] **Step 1: Tests** — authenticated PUT ics foreign uid 201/204 (use 201 if new, 204 if replace — pick **204** always after upsert to keep one status); PUT reservation uid 403; DELETE busy 204; DELETE visit 403; filter body 300000 bytes 413.

- [ ] **Step 2: FAIL.**

- [ ] **Step 3: Wire service; keep GET/REPORT as-is.**

- [ ] **Step 4: PASS CalDAV tests.**

- [ ] **Step 5: Commit** `feat: accept CalDAV writes for busy only`

---

### Task 7: CalDAV rate limit + dummy bcrypt

**Files:**

- Modify: `AppRateLimitProperties.java` — `maxCaldavPerMinute` default 60; `maxGoogleWatchPerMinute` default 120
- Modify: `AuthAbuseFilter.java` — new buckets `CALDAV`, `GOOGLE_WATCH`; classify `/caldav` prefix and `/.well-known/caldav` as CALDAV (even without `/api/`); classify `/api/v1/bookslot/calendar/google/notifications` as GOOGLE_WATCH
- Modify: `CalendarTokenService.matches` — if no hash, still `passwordEncoder.matches(plaintext, passwordEncoder.encode("caldav-dummy-token"))` **wrong**: that encodes a new salt every call. Instead: static dummy hash field generated once in constructor: `passwordEncoder.encode("caldav-dummy-token")` stored in `dummyHash`; on missing connection/hash call `passwordEncoder.matches(plaintext, dummyHash)` and return false.
- Test: `AuthAbuseFilterTest` classify caldav; `CalendarTokenServiceTest` unknown workspace still invokes encoder (spy)

Work from: `bookslot_server`.

- [ ] **Step 1: Failing classify test** `assertEquals(Bucket.CALDAV, filter.classify(caldavRequest))` and dummy-hash test that `passwordEncoder.matches` is called when connection missing.

- [ ] **Step 2: FAIL.**

- [ ] **Step 3: Implement. Do not rate-limit in test profile if filter is `@Profile("!test")` — classify is still unit-tested by newing filter with properties.**

- [ ] **Step 4: PASS.**

- [ ] **Step 5: Commit** `fix: rate-limit CalDAV and dummy-hash missing tokens`

---

### Task 8: Calendar manager roles + OAuth TTL + app.created scope

**Files:**

- Modify: `BookslotWorkspaceGuard.java` — `assertCanManageCalendarIntegrations(workspaceId)`: `assertCanAccessWorkspace` then if current user has authority `ROLE_STAFF` or `STAFF` (and is not platform admin) → 403 `calendar_staff_forbidden`
- Modify: `CalendarConnectionService` issueCaldavToken + startGoogle call manage assert (getConnection stays access-only so staff can **see** status but not mint tokens)
- Modify: `GoogleCalendarOAuthService.disconnect` use manage assert
- Modify: startGoogle: set `googleOauthStateIssuedAt=clock.instant()`; callback reject if issuedAt null or older than 10 minutes; clear state after success/fail
- Modify: `GOOGLE_CALENDAR_SCOPE = "https://www.googleapis.com/auth/calendar.app.created"`
- Inject `Clock` into CalendarConnectionService
- Test: `CalendarConnectionServiceTest`, `GoogleCalendarOAuthServiceTest`, `BookslotWorkspaceGuard` test or connection test with mocked auth

Work from: `bookslot_server`.

- [ ] **Step 1: Tests** — staff issue token 403; owner ok; auth URL contains `calendar.app.created` and does not contain `auth/calendar` as the full scope (query param value exactly app.created); expired state `invalid_oauth_state`.

- [ ] **Step 2: FAIL.**

- [ ] **Step 3: Implement. GET connection remains `assertCanAccessWorkspace` only.**

- [ ] **Step 4: PASS.**

- [ ] **Step 5: Commit** `fix: lock calendar credentials to owners and sign OAuth TTL`

---

### Task 9: Google inbound sync + publisher private properties

**Files:**

- Modify: `GoogleCalendarClient.eventJson` — add `extendedProperties.private.bookslotKind` and `bookslotReservationId`
- Add: `listEvents(String calendarId, String refreshToken, String syncToken)` returns `GoogleEventPage(String nextSyncToken, List<JsonNode> items, boolean gone)` where gone means HTTP 410
- Add: `watch(String calendarId, String refreshToken, String channelId, String address, String token)` returns `WatchHandle(channelId, resourceId, expirationMillis)`
- Add: `stopChannel(String refreshToken, String channelId, String resourceId)`
- Create: `GoogleCalendarInboundSync.java` — `sync(String workspaceId)`
- Extend: `ExternalBusyService.applyGoogleEvent`
- Test: `GoogleCalendarClientTest` or publisher test for JSON kind; `GoogleCalendarInboundSyncTest`; `ExternalBusyServiceTest` google cases

**Interfaces:**

`applyGoogleEvent`:

- Read `extendedProperties.private.bookslotKind` and `id`, `status`, `start`, `end`, `summary`
- If kind VISIT or reservation id exists non-BLOCKED: if cancelled or times differ from Mongo, call `publisher.sync(reservation, false)` (re-push); return without Mongo visit update
- If status cancelled and mapped Busy: delete those rows
- Else upsert like CalDAV with source GOOGLE, uid=event.id
- Recurring Google: if `recurrence` present, fetch instances is extra HTTP — **YAGNI v1**: if event has `recurrence` and is master (`status!=cancelled`), skip master and rely on instance items (`recurringEventId` set) from the same list; if only master with recurrence in incremental sync, `listEvents` with `singleEvents=true` on full resync. Incremental `events.list` **must** use `singleEvents=true` so instances appear.

`sync`:

1. Load connection; if not connected return
2. listEvents with syncToken; if gone, list with timeMin/timeMax window, singleEvents true
3. apply each item; save nextSyncToken on connection
4. Failures: log, `googleStatus=error`, `googleLastError=sync_failed`; do not throw to webhook

Work from: `bookslot_server`.

- [ ] **Step 1: Tests** — eventJson contains bookslotKind BUSY/VISIT; inbound cancelled Busy deletes; inbound VISIT time change does not change Mongo startsAt and invokes publisher; 410 triggers window list.

- [ ] **Step 2: FAIL.**

- [ ] **Step 3: Implement. Watch HTTP can wait for Task 10 if client methods exist here.**

- [ ] **Step 4: PASS.**

- [ ] **Step 5: Commit** `feat: import Google Bookslot events as busy and revert visits`

---

### Task 10: Google watch webhook + connect/disconnect

**Files:**

- Modify: `GoogleCalendarProperties` + `watchUrl` default `http://localhost:9999/api/v1/bookslot/calendar/google/notifications` (prod HTTPS in `application-prod.yml`)
- Create: `GoogleCalendarWatchService` — `ensureWatch(workspaceId)`, `stopWatch(connection)`, `renewExpired(Clock)`
- Create: `GoogleCalendarWatchController` POST notifications
- Modify: `GoogleCalendarOAuthService.handleCallback` after connected → `ensureWatch`; `disconnect` → stopWatch then clear google fields **except do not delete EXTERNAL busy**
- Modify: `PublicEndpointPolicy` public + csrf for `/api/v1/bookslot/calendar/google/notifications`
- Optional: `@Scheduled` 6h `renewExpired` if project already has scheduling; else document call from existing scheduler if none exists — **if no `@EnableScheduling` job pattern, add a small `GoogleCalendarWatchRenewJob` with `@Scheduled(fixedDelayString = "PT6H")` only if scheduling is already enabled; if not enabled, renew inside `ensureWatch` when expiration < now+24h on any inbound/sync**
- Test: `GoogleCalendarWatchControllerTest` / service test

**Webhook:**

1. Headers `X-Goog-Channel-ID`, `X-Goog-Channel-Token`, `X-Goog-Resource-State`
2. Find connection by `googleChannelId`; missing or token mismatch → 401; use `passwordEncoder.matches(token, hash)` (hash from encode of token at watch time)
3. resource-state `sync` → 200 empty, no inbound sync
4. else 200 and `bookingNotifyExecutor.execute(() -> inboundSync.sync(workspaceId))`
5. Never log token

`ensureWatch`: new channel UUID, 32-byte url-safe token, encode hash, client.watch with config watchUrl, store ids/expiration.

Disconnect: stopChannel best-effort; null refresh, calendar id, email, error, state, syncToken, channel fields; status disconnected; **do not** `findByWorkspaceId` wipe EXTERNAL busy; still clear `googleCalendarEventId` on rows (existing) — **keep EXTERNAL busy rows**. Existing `clearReservationEventIds` wipes ids on all reservations including busy — that is OK (ids are Google event ids); do **not** delete reservation documents.

Work from: `bookslot_server`.

- [ ] **Step 1: Tests** — wrong token 401 and inboundSync never called; sync handshake 200 no sync; exists 200 and executor ran; disconnect leaves EXTERNAL BLOCKED row; callback starts watch.

- [ ] **Step 2: FAIL.**

- [ ] **Step 3: Implement.**

- [ ] **Step 4: PASS.**

- [ ] **Step 5: Commit** `feat: secure Google calendar watch for busy inbound`

---

### Task 11: Integrations copy (all locales)

**Files:**

- Modify: `bookslot_ui/lib/i18n/bookslotTranslations.ts` — add `integrationsTwoWayHint: string` on `BookslotAdminTranslations`
- Modify: `bookslotTranslations.test.ts` — every `APP_LOCALES` has a distinct non-empty hint; en/uk mention Busy and that visits are not editable on the phone
- Modify: `AdminIntegrations.tsx` — render hint under CalDAV iOS hint and under Google card
- Test: existing catalog integrity must stay green

**Copy (en):** `Events you create in the Bookslot calendar become Busy in Bookslot and block online booking. Client visits stay read-only on your phone — changing them there will not change Bookslot.`

Ukrainian and every other `APP_LOCALES` entry must be real translations (not English copies). Distinct strings per locale for catalog tests.

Work from: `bookslot_ui`.

- [ ] **Step 1: Failing test** that `integrationsTwoWayHint` exists for all locales and uk/en contain the product rules.

- [ ] **Step 2: FAIL.**

- [ ] **Step 3: Add keys + UI paragraph with `t.admin.integrationsTwoWayHint`.**

- [ ] **Step 4: `npx vitest run lib/i18n/bookslotTranslations.test.ts lib/i18n/catalog-locale-integrity.test.ts` PASS.**

- [ ] **Step 5: Commit** `feat: explain two-way Busy calendar rules in Integrations`

---

## Notes for implementers

- Do not add ical4j or Google client libraries.
- Do not enable CalDAV write for VISIT.
- Do not widen Google scope.
- Do not delete EXTERNAL Busy on Google disconnect.
- Dummy bcrypt must use a **stable** dummy hash created once.
- CalendarEvent constructor updates will break existing tests — fix call sites in the same task that changes the record.
