# Admin External Calendar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Workspace admins connect Google Calendar (dedicated `Bookslot` calendar, live push) and iOS/other CalDAV clients (read-only collection) so Bookslot visits appear on the phone they actually use.

**Architecture:** Map each `BookslotReservation` to a `CalendarEvent`. CalDAV serves live ICS/XML from Mongo. Google Calendar API inserts/patches/deletes using a stored refresh token. Reservation writes enqueue sync on the existing notify executor and never fail the booking.

**Tech Stack:** Spring Boot 3.5.5, Java 25, MongoDB, RestTemplate, BCrypt, TotpSecretCipher, JUnit 5, Mockito; Next.js App Router, vitest, existing `fetchJSON`.

**Spec:** `bookslot_ui/docs/superpowers/specs/2026-12-26-admin-external-calendar-design.md`

**Repos:** Server work in `bookslot_server`. UI work in `bookslot_ui`. Do not mix admin-statistics uncommitted files into this feature.

## Global Constraints

- Audience is admin/workspace only; never patron calendars.
- Outbound only: CalDAV `PUT`/`DELETE`/`MKCALENDAR`/`PROPPATCH` return 403 `write_disabled`.
- Sync statuses: `PENDING`, `CONFIRMED`, `NO_SHOW`, `BLOCKED`. Omit and delete Google events for `CANCELLED` and deleted rows.
- Event description lines exactly: `Service: `, `Client: `, `Phone: `, `Status: ` (English labels, LF).
- Dedicated Google calendar display name is exactly `Bookslot`.
- CalDAV username is workspace `hostLabel`; password is a one-time token stored as BCrypt only.
- Google refresh token encrypted with existing `TotpSecretCipher` (`v1:` prefix).
- No ical4j, no Google Calendar Java client library.
- Do not change login OAuth (`/api/auth/oauth/google/**`).
- External sync must not fail reservation create/update/delete.
- UI copy via `useBookslotTranslation()`; no hardcoded Czech on `/admin/integrations`.
- New page chrome: no `next/link`; use `<a href>`.
- Every `APP_LOCALES` entry must have distinct Integrations copy (catalog integrity).
- Default time window: now−90d through now+400d.
- Maven: `/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn` with `-o` when possible.
- TDD: failing test first, watch it fail, then minimal production code.
- UI tests: `npx vitest run <file>`.

## File map

**Server create**

- `src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/CalendarEvent.java`
- `src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/CalendarEventMapper.java`
- `src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/IcsSerializer.java`
- `src/main/java/com/panasiuk/pidkati/model/bookslot/BookslotCalendarConnection.java`
- `src/main/java/com/panasiuk/pidkati/repository/bookslot/BookslotCalendarConnectionRepository.java`
- `src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/CalendarTokenService.java`
- `src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/CaldavXml.java`
- `src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/CaldavService.java`
- `src/main/java/com/panasiuk/pidkati/controller/bookslot/CaldavController.java`
- `src/main/java/com/panasiuk/pidkati/dto/bookslot/CalendarConnectionDto.java`
- `src/main/java/com/panasiuk/pidkati/dto/bookslot/CaldavTokenResponseDto.java`
- `src/main/java/com/panasiuk/pidkati/dto/bookslot/GoogleCalendarStartResponseDto.java`
- `src/main/java/com/panasiuk/pidkati/config/bookslot/GoogleCalendarProperties.java`
- `src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/GoogleCalendarOAuthService.java`
- `src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/GoogleCalendarClient.java`
- `src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/GoogleCalendarPublisher.java`
- `src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/ExternalCalendarSync.java`
- `src/main/java/com/panasiuk/pidkati/controller/bookslot/BookslotAdminCalendarRestController.java`
- matching tests under `src/test/java/...`

**Server modify**

- `BookslotReservation.java` — `googleCalendarEventId`
- `BookslotReservationService.java` — inject `ExternalCalendarSync`, enqueue after save
- `BookslotReservationServiceTest.java` — constructor + sync assertions
- `PublicEndpointPolicy.java` + test — CalDAV anonymous + CSRF ignore; Google calendar callback CSRF ignore
- `SecurityConfig.java` — CORS methods include `PROPFIND`, `REPORT`; permit CalDAV matchers
- `application-dev.yml` / `application-prod.yml` — `bookslot.google-calendar.*`

**UI create**

- `lib/bookslot/calendarConnectionApi.ts`
- `lib/bookslot/calendarConnectionApi.test.ts`
- `components/admin/AdminIntegrations.tsx`

**UI modify**

- `lib/i18n/adminNav.ts` + `adminNav.test.ts`
- `lib/i18n/bookslotTranslations.ts` + focused tests
- `app/admin/integrations/page.tsx`

---

### Task 1: CalendarEvent mapper

**Files:**

- Create: `bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/CalendarEvent.java`
- Create: `bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/CalendarEventMapper.java`
- Test: `bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/calendar/CalendarEventMapperTest.java`

**Interfaces:**

- Consumes: `BookslotReservation`, `BookslotWorkspace.ianaTimeZone`
- Produces: `CalendarEventMapper.toEvent(BookslotReservation reservation, String ianaTimeZone)` → `CalendarEvent` or `null` if `CANCELLED`. `CalendarEvent` fields: `String uid`, `Instant dtStart`, `Instant dtEnd`, `String summary`, `String description`, `String icsStatus`, `String timeZone`, `boolean omitted`.

Work from: `bookslot_server` worktree.

- [ ] **Step 1: Write the failing test**

```java
@Test
void mapsConfirmedVisit_fullCardAndStableUid() {
    BookslotReservation r = new BookslotReservation()
            .setId("res_1")
            .setStatus(BookslotReservationStatus.CONFIRMED)
            .setStartsAt(Instant.parse("2026-12-26T10:00:00Z"))
            .setGuestGivenName("Anna")
            .setGuestFamilyName("Koval")
            .setGuestPhone("+380991112233")
            .setTreatmentSnapshot(new ReservationTreatmentSnapshot()
                    .setDurationMinutes(45)
                    .setTitlesByLocale(Map.of("uk", "Стрижка", "en", "Cut")));
    CalendarEvent event = CalendarEventMapper.toEvent(r, "Europe/Kyiv");
    assertEquals("reservation-res_1@bookslot", event.uid());
    assertEquals(Instant.parse("2026-12-26T10:00:00Z"), event.dtStart());
    assertEquals(Instant.parse("2026-12-26T10:45:00Z"), event.dtEnd());
    assertEquals("Стрижка — Anna Koval", event.summary());
    assertEquals("CONFIRMED", event.icsStatus());
    assertEquals("Europe/Kyiv", event.timeZone());
    assertTrue(event.description().contains("Service: Стрижка"));
    assertTrue(event.description().contains("Client: Anna Koval"));
    assertTrue(event.description().contains("Phone: +380991112233"));
    assertTrue(event.description().contains("Status: CONFIRMED"));
}

@Test
void cancelled_returnsNull() {
    BookslotReservation r = new BookslotReservation()
            .setId("res_x")
            .setStatus(BookslotReservationStatus.CANCELLED)
            .setStartsAt(Instant.parse("2026-12-26T10:00:00Z"));
    assertNull(CalendarEventMapper.toEvent(r, "UTC"));
}

@Test
void pending_isTentative_blankPhoneUsesDash() {
    BookslotReservation r = new BookslotReservation()
            .setId("res_p")
            .setStatus(BookslotReservationStatus.PENDING)
            .setStartsAt(Instant.parse("2026-12-26T10:00:00Z"))
            .setGuestGivenName("Ira")
            .setTreatmentSnapshot(new ReservationTreatmentSnapshot()
                    .setDurationMinutes(30)
                    .setTitlesByLocale(Map.of("en", "Color")));
    CalendarEvent event = CalendarEventMapper.toEvent(r, null);
    assertEquals("TENTATIVE", event.icsStatus());
    assertEquals("UTC", event.timeZone());
    assertTrue(event.description().contains("Phone: —"));
}

@Test
void blocked_usesBusyNoteAsSummary() {
    BookslotReservation r = new BookslotReservation()
            .setId("res_b")
            .setStatus(BookslotReservationStatus.BLOCKED)
            .setStartsAt(Instant.parse("2026-12-26T10:00:00Z"))
            .setGuestGivenName("Lunch")
            .setTreatmentSnapshot(new ReservationTreatmentSnapshot().setDurationMinutes(60));
    CalendarEvent event = CalendarEventMapper.toEvent(r, "UTC");
    assertEquals("Lunch", event.summary());
    assertTrue(event.description().contains("Status: BLOCKED"));
}

@Test
void missingDuration_defaultsTo30Minutes() {
    BookslotReservation r = new BookslotReservation()
            .setId("res_d")
            .setStatus(BookslotReservationStatus.NO_SHOW)
            .setStartsAt(Instant.parse("2026-12-26T10:00:00Z"))
            .setTreatmentSnapshot(new ReservationTreatmentSnapshot());
    CalendarEvent event = CalendarEventMapper.toEvent(r, "UTC");
    assertEquals(Instant.parse("2026-12-26T10:30:00Z"), event.dtEnd());
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn -o -Dtest=CalendarEventMapperTest test`

Expected: FAIL compile or "cannot find symbol CalendarEventMapper"

- [ ] **Step 3: Write minimal implementation**

`CalendarEvent` as a record. `CalendarEventMapper` public final class, static `toEvent`. Default duration 30. Title: `uk` then `en` then first non-blank. Blank timezone → `UTC`. Phone blank → `—`.

- [ ] **Step 4: Run tests and make sure they pass**

Same Maven command. Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/CalendarEvent.java \
  src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/CalendarEventMapper.java \
  src/test/java/com/panasiuk/pidkati/service/bookslot/calendar/CalendarEventMapperTest.java
git commit -m "$(cat <<'EOF'
feat: map Bookslot reservations to calendar events

Stable UIDs and full-card descriptions so Google and CalDAV share one shape.
EOF
)"
```

---

### Task 2: ICS serializer

**Files:**

- Create: `bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/IcsSerializer.java`
- Test: `bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/calendar/IcsSerializerTest.java`

**Interfaces:**

- Consumes: `CalendarEvent`
- Produces: `IcsSerializer.serialize(CalendarEvent event)` → `String`; `IcsSerializer.calendar(List<CalendarEvent> events)` → wrapping `VCALENDAR`.

Work from: `bookslot_server` worktree.

- [ ] **Step 1: Write the failing test**

```java
@Test
void serialize_veventWithEscapedTextAndUtcStamps() {
    CalendarEvent event = new CalendarEvent(
            "reservation-res_1@bookslot",
            Instant.parse("2026-12-26T10:00:00Z"),
            Instant.parse("2026-12-26T10:45:00Z"),
            "Cut — Anna, Koval",
            "Service: Cut\nClient: Anna\nPhone: +1\nStatus: CONFIRMED",
            "CONFIRMED",
            "UTC");
    String ics = IcsSerializer.serialize(event);
    assertTrue(ics.contains("BEGIN:VEVENT"));
    assertTrue(ics.contains("UID:reservation-res_1@bookslot"));
    assertTrue(ics.contains("DTSTART:20261226T100000Z"));
    assertTrue(ics.contains("DTEND:20261226T104500Z"));
    assertTrue(ics.contains("STATUS:CONFIRMED"));
    assertTrue(ics.contains("TRANSP:OPAQUE"));
    assertTrue(ics.contains("SUMMARY:Cut — Anna\\, Koval"));
    assertTrue(ics.contains("DESCRIPTION:Service: Cut\\nClient: Anna\\nPhone: +1\\nStatus: CONFIRMED"));
    assertTrue(ics.contains("END:VEVENT"));
}

@Test
void calendar_wrapsEvents() {
    CalendarEvent event = new CalendarEvent(
            "reservation-a@bookslot",
            Instant.parse("2026-12-26T10:00:00Z"),
            Instant.parse("2026-12-26T10:30:00Z"),
            "A",
            "Service: A\nClient: \nPhone: —\nStatus: PENDING",
            "TENTATIVE",
            "UTC");
    String cal = IcsSerializer.calendar(List.of(event));
    assertTrue(cal.startsWith("BEGIN:VCALENDAR"));
    assertTrue(cal.contains("PRODID:-//Bookslot//Calendar//EN"));
    assertTrue(cal.contains("VERSION:2.0"));
    assertTrue(cal.contains("BEGIN:VEVENT"));
    assertTrue(cal.trim().endsWith("END:VCALENDAR"));
}
```

Escape `,` `;` `\` and newlines in TEXT per RFC 5545. Folding lines > 75 octets is optional; keep lines shorter than 75 if easy.

- [ ] **Step 2: Run test to verify it fails**

`mvn -o -Dtest=IcsSerializerTest test` — expected missing class.

- [ ] **Step 3: Minimal IcsSerializer**

- [ ] **Step 4: Tests pass**

- [ ] **Step 5: Commit** `feat: serialize calendar events to ICS`

---

### Task 3: Calendar connection + CalDAV token

**Files:**

- Create: `bookslot_server/src/main/java/com/panasiuk/pidkati/model/bookslot/BookslotCalendarConnection.java`
- Create: `bookslot_server/src/main/java/com/panasiuk/pidkati/repository/bookslot/BookslotCalendarConnectionRepository.java`
- Create: `bookslot_server/src/main/java/com/panasiuk/pidkati/service/bookslot/calendar/CalendarTokenService.java`
- Test: `bookslot_server/src/test/java/com/panasiuk/pidkati/service/bookslot/calendar/CalendarTokenServiceTest.java`
- Modify: `BookslotReservation.java` add `private String googleCalendarEventId;`

**Interfaces:**

- Consumes: `PasswordEncoder`, `BookslotCalendarConnectionRepository`
- Produces:
  - `CalendarTokenService.IssuedToken issue(String workspaceId)` with `plaintext`, `tokenVersion`
  - `boolean matches(String workspaceId, String plaintext)`
  - Document collection `bookslot_calendar_connections`, `@Id workspaceId`

Work from: `bookslot_server` worktree.

- [ ] **Step 1: Failing tests**

```java
@Test
void issue_returnsReadableTokenOnce_andHashesAtRest() {
    when(repository.findById("ws1")).thenReturn(Optional.empty());
    when(repository.save(any())).thenAnswer(inv -> inv.getArgument(0));
    CalendarTokenService.IssuedToken issued = service.issue("ws1");
    assertNotNull(issued.plaintext());
    assertTrue(issued.plaintext().length() >= 24);
    assertEquals(1, issued.tokenVersion());
    ArgumentCaptor<BookslotCalendarConnection> cap = ArgumentCaptor.forClass(BookslotCalendarConnection.class);
    verify(repository).save(cap.capture());
    assertNotEquals(issued.plaintext(), cap.getValue().getCaldavTokenHash());
    assertTrue(passwordEncoder.matches(issued.plaintext(), cap.getValue().getCaldavTokenHash()));
}

@Test
void rotate_bumpsVersion_oldTokenFails() {
    BookslotCalendarConnection existing = new BookslotCalendarConnection()
            .setWorkspaceId("ws1")
            .setCaldavTokenHash(passwordEncoder.encode("old-token"))
            .setCaldavTokenVersion(1);
    when(repository.findById("ws1")).thenReturn(Optional.of(existing));
    when(repository.save(any())).thenAnswer(inv -> inv.getArgument(0));
    var issued = service.issue("ws1");
    assertEquals(2, issued.tokenVersion());
    assertFalse(passwordEncoder.matches("old-token", existing.getCaldavTokenHash()));
}

@Test
void matches_acceptsCurrentTokenOnly() {
    String hash = passwordEncoder.encode("secret-token");
    when(repository.findById("ws1")).thenReturn(Optional.of(
            new BookslotCalendarConnection().setWorkspaceId("ws1").setCaldavTokenHash(hash).setCaldavTokenVersion(1)));
    assertTrue(service.matches("ws1", "secret-token"));
    assertFalse(service.matches("ws1", "wrong"));
    assertFalse(service.matches("missing", "secret-token"));
}
```

Use a real `new BCryptPasswordEncoder()` in the test (not a mock) so `matches` is real behavior.

Plaintext: 32 bytes URL-safe Base64 without padding.

- [ ] **Step 2: Watch fail**

- [ ] **Step 3: Implement model (Lombok chain like other bookslot models), Mongo repository, service**

- [ ] **Step 4: Pass**

- [ ] **Step 5: Commit** `feat: store hashed CalDAV calendar tokens per workspace`

---

### Task 4: CalDAV read protocol + security

**Files:**

- Create: `CaldavXml.java`, `CaldavService.java`, `CaldavController.java` (or a single `@Controller` that returns `ResponseEntity<byte[]>` with `application/xml`)
- Test: `CaldavServiceTest.java`, `CaldavControllerTest.java` (MockMvc or service-level XML assertions), `PublicEndpointPolicyTest.java` updates
- Modify: `PublicEndpointPolicy.java`, `SecurityConfig.java` (CORS + authorize)

**Interfaces:**

- Consumes: `CalendarTokenService`, `BookslotWorkspaceRepository`, `BookslotReservationRepository`, `CalendarEventMapper`, `IcsSerializer`
- Produces: HTTP handlers for `/.well-known/caldav` and `/caldav/{workspaceId}/**`
- `CaldavService.propfind(...)` and `report(...)` return XML strings
- `getctag` = `tokenVersion + "-" + latest reservation updatedAt epoch millis` (0 if none)

Work from: `bookslot_server` worktree.

Spring MVC does not bind `PROPFIND`/`REPORT` by default. Register:

```java
@Bean
public DispatcherServletPath /* skip */ 
```

Use a `@Controller` with:

```java
@RequestMapping(value = "/caldav/{workspaceId}/**", method = { RequestMethod.OPTIONS, RequestMethod.GET, RequestMethod.HEAD })
```

and a `OncePerRequestFilter` **or** `RouterFunction` **or** servlet. Preferred: `CaldavFilter` mapped to `/caldav/*` and `/.well-known/caldav` that delegates to `CaldavService`, so PROPFIND works. Register the filter in `SecurityConfig` after JWT is skipped (CalDAV is anonymous + Basic inside the filter).

`PublicEndpointPolicy.ANONYMOUS_PATHS` add `/caldav/**`, `/.well-known/caldav`.  
`CSRF_IGNORED_PATHS` add the same.

CORS `allowedMethods` add `PROPFIND`, `REPORT`, `HEAD`.

Auth inside CalDAV: parse `Authorization: Basic`. Username must equal workspace `hostLabel`. Password via `CalendarTokenService.matches(workspaceId, password)`.

- [ ] **Step 1: Failing tests** (service-level, no Spring container required for XML)

```java
@Test
void options_advertiseCalendarAccess() {
    CaldavResponse r = service.options();
    assertEquals(200, r.status());
    assertTrue(r.headers().get("DAV").contains("calendar-access"));
    assertTrue(r.headers().get("Allow").contains("PROPFIND"));
    assertTrue(r.headers().get("Allow").contains("REPORT"));
    assertFalse(r.headers().get("Allow").contains("PUT"));
}

@Test
void put_isForbiddenWriteDisabled() {
    CaldavResponse r = service.put();
    assertEquals(403, r.status());
    assertTrue(r.body().contains("write_disabled"));
}

@Test
void report_includesMappedEvent_omitsCancelled() { /* load two reservations, assert UID in XML/ICS */ }

@Test
void unauthorized_whenPasswordWrong() { /* 401 + WWW-Authenticate */ }

@Test
void wellKnown_redirects() { /* 301 Location /caldav/ */ }
```

Policy tests:

```java
assertTrue(PublicEndpointPolicy.isPublic("PROPFIND", "/caldav/ws1/calendar/"));
assertTrue(PublicEndpointPolicy.csrfIgnored("/caldav/ws1/calendar/"));
assertTrue(PublicEndpointPolicy.csrfIgnored("/.well-known/caldav"));
assertTrue(PublicEndpointPolicy.csrfIgnored("/api/v1/bookslot/admin/calendar/google/callback"));
```

- [ ] **Step 2: Fail**

- [ ] **Step 3: Implement XML (DAV: and CalDAV namespaces), Basic auth, default window now-90d / now+400d, GET `.ics` using `IcsSerializer`**

Apple `getctag` on collection. `getetag` per event = reservation `updatedAt` or id+status.

- [ ] **Step 4: Pass including `PublicEndpointPolicyTest`**

- [ ] **Step 5: Commit** `feat: serve read-only CalDAV for workspace calendars`

---

### Task 5: Admin calendar connection API

**Files:**

- Create DTOs, `GoogleCalendarProperties`, `BookslotAdminCalendarRestController`
- Create `CalendarConnectionService` that builds `CalendarConnectionDto`
- Test: `BookslotAdminCalendarRestControllerTest.java`, `CalendarConnectionServiceTest.java`
- Modify yml for:

```yaml
bookslot:
  google-calendar:
    client-id: ${GOOGLE_CALENDAR_CLIENT_ID:}
    client-secret: ${GOOGLE_CALENDAR_CLIENT_SECRET:}
    redirect-uri: ${GOOGLE_CALENDAR_REDIRECT_URI:http://localhost:9999/api/v1/bookslot/admin/calendar/google/callback}
    public-api-origin: ${BOOKSLOT_PUBLIC_API_ORIGIN:http://localhost:9999}
    frontend-integrations-url: ${BOOKSLOT_INTEGRATIONS_URL:http://localhost:3000/admin/integrations}
```

**Interfaces:**

- `GET /api/v1/bookslot/admin/calendar/connection?workspaceId=`
- `POST /api/v1/bookslot/admin/calendar/caldav/token` body `{ "workspaceId": "..." }`
- Guard with `BookslotWorkspaceGuard.assertCanAccessWorkspace`
- Same `@PreAuthorize` as `BookslotAdminRestController`

`caldavServerUrl` = `public-api-origin + "/caldav/" + workspaceId + "/calendar/"`  
`caldavUsername` = hostLabel  
GET connection never includes password.

- [ ] **Step 1: Controller unit tests with mocked service** (same style as `BookslotAdminStatisticsRestControllerTest`)

```java
@Test
void getConnection_delegates() {
    when(service.getConnection("ws")).thenReturn(dto);
    assertEquals(dto, controller.getConnection("ws"));
}

@Test
void issueToken_delegates() {
    when(service.issueCaldavToken("ws")).thenReturn(tokenDto);
    assertEquals(tokenDto, controller.issueCaldavToken(new WorkspaceIdBody().setWorkspaceId("ws")));
}
```

Service tests: unknown workspace 404; DTO fields; issue token returns plaintext once.

- [ ] **Step 2–4:** TDD implement

- [ ] **Step 5: Commit** `feat: expose admin calendar connection and CalDAV token APIs`

Google start/callback can be stubbed to 501 in this task **only if** Task 6 immediately implements them. Prefer empty methods that Task 6 fills — do not ship 501. If this task would be incomplete, include Google start URL builder with a fake client as long as tests lock the URL shape:

`https://accounts.google.com/o/oauth2/v2/auth?client_id=&redirect_uri=&response_type=code&scope=https://www.googleapis.com/auth/calendar&access_type=offline&prompt=consent&state=`

State: `workspaceId` + `.` + HMAC or random nonce stored on connection `googleOauthState`.

---

### Task 6: Google Calendar OAuth + publisher

**Files:**

- `GoogleCalendarOAuthService.java`, `GoogleCalendarClient.java`, `GoogleCalendarPublisher.java`, `ExternalCalendarSync.java`
- Tests with mocked `RestTemplate` / a tiny `GoogleCalendarHttp` interface:

```java
public interface GoogleCalendarHttp {
    String postForm(String url, MultiValueMap<String, String> form);
    String json(String method, String url, String bearer, String jsonBody);
}
```

**Interfaces:**

- `authorizationUrl(workspaceId)` 
- `handleCallback(code, state)` — exchange, encrypt refresh, create calendar named `Bookslot` if id missing, backfill window
- `disconnect(workspaceId)`
- `GoogleCalendarPublisher.sync(BookslotReservation reservation)` insert/patch/delete
- `ExternalCalendarSync.afterChange(BookslotReservation reservation, boolean deleted)` no-op if Google disconnected; still no-op for CalDAV (live read)

On insert response parse `id` into `reservation.googleCalendarEventId` and save (publisher may call repository).

401 → refresh access token once → retry; then set `googleStatus=error`.

- [ ] **Step 1: Tests**

```java
@Test
void publisher_insertsWhenNoGoogleEventId() { /* http.json POST calendars/cal_bookslot/events */ }

@Test
void publisher_patchesWhenEventIdPresent() {}

@Test
void publisher_deletesWhenCancelledOrDeletedFlag() {}

@Test
void publisher_noopWhenDisconnected() { verify(http, never()).json(any(), any(), any(), any()); }

@Test
void oauth_storesEncryptedRefreshAndCalendarId() {
    // cipher.encrypt called; connection.googleStatus connected
}

@Test
void disconnect_clearsTokens() {}
```

Use a real `TotpSecretCipher` with a 32-byte test key via `MfaProperties` if easy; otherwise mock cipher and assert `encrypt` called.

- [ ] **Step 2–4:** Implement. Wire callback GET on admin calendar controller. Redirect to `frontend-integrations-url?google=connected` or `error`. CSRF already ignored in Task 4.

- [ ] **Step 5: Commit** `feat: push Bookslot events to a dedicated Google calendar`

---

### Task 7: Hook reservation writes + never fail bookings

**Files:**

- Modify: `BookslotReservationService.java`, `BookslotReservationServiceTest.java`

**Interfaces:**

- Consumes: `ExternalCalendarSync`
- After `saveOccupied` / `updateStatus` save / `delete`, `bookingNotifyExecutor.execute(() -> externalCalendarSync.afterChange(reservation, deleted))` wrapped in try/catch inside the runnable as well.

Add `@Mock ExternalCalendarSync externalCalendarSync` and pass into `newService`.

- [ ] **Step 1: Tests** (extend existing service test)

```java
@Test
void createAdminReservation_enqueuesExternalCalendarSync() {
    // existing happy-path stubs from a working create test; then:
    verify(externalCalendarSync).afterChange(any(BookslotReservation.class), eq(false));
}

@Test
void updateStatusCancelled_syncsWithDeletedFalse_statusCancelled() {
    // mapper omits; publisher deletes — sync still called with saved entity
    verify(externalCalendarSync).afterChange(any(), eq(false));
}

@Test
void delete_syncsDeletedTrue() {
    verify(externalCalendarSync).afterChange(any(), eq(true));
}

@Test
void requestReservation_succeedsWhenSyncThrows() {
    doThrow(new RuntimeException("google down")).when(externalCalendarSync).afterChange(any(), anyBoolean());
    // still returns dto / saves
}
```

If executor is `Runnable::run`, `doThrow` on sync will throw on the test thread **unless** the service catches inside the runnable. Spec: catch inside runnable, log warn, do not throw.

```java
bookingNotifyExecutor.execute(() -> {
    try {
        externalCalendarSync.afterChange(saved, false);
    } catch (Exception e) {
        log.warn("External calendar sync failed for {}: {}", saved.getId(), e.getMessage());
    }
});
```

Reuse the same executor as notify; may run two runnables (notify + sync) or one runnable that calls both. Prefer **separate execute** so notify failure does not skip calendar. Order not required.

- [ ] **Step 2: Fail** (constructor arity / missing verify)

- [ ] **Step 3: Wire**

- [ ] **Step 4: Full `BookslotReservationServiceTest` green**

- [ ] **Step 5: Commit** `feat: sync external calendars after reservation writes`

---

### Task 8: UI i18n + nav

**Files:** `bookslot_ui/lib/i18n/adminNav.ts`, `adminNav.test.ts`, `bookslotTranslations.ts`, `bookslotTranslations.test.ts`

Work from: `bookslot_ui` worktree.

Insert Settings item after billing in **every** locale array:

| locale | label |
|---|---|
| uk | Інтеграції |
| en | Integrations |
| cs | Integrace |
| ru | Интеграции |
| de | Integrationen |
| fr | Intégrations |
| es | Integraciones |
| pt-BR | Integrações |
| pl | Integracje |

`MVP_HREFS` insert `/admin/integrations` immediately after `/admin/billing`.

Add `BookslotAdminTranslations` keys (all locales, no Latin-locale Cyrillic):

- `integrationsTitle`
- `integrationsGoogleTitle`
- `integrationsGoogleConnect`
- `integrationsGoogleConnected`
- `integrationsGoogleDisconnect`
- `integrationsCaldavTitle`
- `integrationsCaldavServer`
- `integrationsCaldavUsername`
- `integrationsCaldavGenerate`
- `integrationsCaldavRotate`
- `integrationsCaldavPasswordOnce`
- `integrationsCaldavIosHint`
- `integrationsGoogleError`
- `integrationsCopy`
- `integrationsBookingUrl` (keep QR section titled)

English values:

- integrationsTitle: `Integrations`
- integrationsGoogleTitle: `Google Calendar`
- integrationsGoogleConnect: `Connect Google Calendar`
- integrationsGoogleConnected: `Connected as {email}`
- integrationsGoogleDisconnect: `Disconnect`
- integrationsCaldavTitle: `iPhone and other calendars (CalDAV)`
- integrationsCaldavServer: `Server`
- integrationsCaldavUsername: `Username`
- integrationsCaldavGenerate: `Generate password`
- integrationsCaldavRotate: `Rotate password`
- integrationsCaldavPasswordOnce: `Copy this password now. It will not be shown again.`
- integrationsCaldavIosHint: `On iPhone: Settings → Calendar → Accounts → Add Account → Other → Add CalDAV Account. Use the server, username, and password above.`
- integrationsGoogleError: `Google Calendar could not connect. Try again.`
- integrationsCopy: `Copy`
- integrationsBookingUrl: `Booking URL`

Ukrainian `integrationsTitle` = `Інтеграції`. Czech title `Integrace` (the old page H1) but only for `cs`.

- [ ] **Step 1:** Tests in `adminNav.test.ts` (href after billing; uk label) and `bookslotTranslations.test.ts` (en/uk/cs keys; en must not contain `Načítám` / `Integrace` for google connect).

- [ ] **Step 2–4**

- [ ] **Step 5: Commit** (UI repo) `feat: add Integrations nav and calendar copy`

Also run `npx vitest run lib/i18n/catalog-locale-integrity.test.ts lib/i18n/adminNav.test.ts`.

---

### Task 9: Integrations page + API client

**Files:**

- Create: `lib/bookslot/calendarConnectionApi.ts`, `calendarConnectionApi.test.ts`, `components/admin/AdminIntegrations.tsx`
- Modify: `app/admin/integrations/page.tsx`

**Interfaces:**

```ts
export type CalendarConnectionDto = {
  workspaceId: string;
  caldavConfigured: boolean;
  caldavUsername: string;
  caldavServerUrl: string;
  caldavTokenVersion: number;
  googleStatus: "disconnected" | "connected" | "error";
  googleEmail: string | null;
  googleCalendarId: string | null;
  googleLastError: string | null;
};

export type CaldavTokenResponseDto = {
  serverUrl: string;
  username: string;
  password: string;
  tokenVersion: number;
};

fetchCalendarConnection(workspaceId)
issueCaldavToken(workspaceId)
startGoogleCalendar(workspaceId) // POST → { authorizationUrl }; then window.location = url
disconnectGoogleCalendar(workspaceId)
```

Page: glass panels, QR/booking URL retained, Reserve/Meta checkboxes **removed**. Connect sets `window.location` to `authorizationUrl`. After `?google=connected|error` show banner then `history.replaceState` to `/admin/integrations`.

Password field appears only from the POST response in component state.

No `next/link`.

- [ ] **Step 1:** API client tests with mocked `fetchJSON` (same pattern as `statisticsApi` tests if present; otherwise mock module).

Presenter optional: `googleBannerFromQuery(search: string): "connected" | "error" | null`

```ts
it("reads google query", () => {
  expect(googleBannerFromQuery("?google=connected")).toBe("connected");
  expect(googleBannerFromQuery("?google=error")).toBe("error");
  expect(googleBannerFromQuery("")).toBe(null);
});
```

Put `googleBannerFromQuery` in `calendarConnectionApi.ts`.

- [ ] **Step 2–4:** Implement page using `useBookslotTranslation`, workspace id from `currentAdminWorkspaceId`.

- [ ] **Step 5: Commit** `feat: let admins connect Google Calendar and CalDAV`

---

## Self-review

1. Spec coverage: mapper, ICS, CalDAV read+403 writes, token, Google OAuth/publisher, reservation hook, nav/i18n, integrations UI, QR kept, Reserve/Meta removed, encryption, window, sync statuses.
2. Placeholders: none intended; Task 5 must not ship Google as 501.
3. Types: `CalendarEvent` record, `ExternalCalendarSync.afterChange(reservation, deleted)`, DTO field names match UI.
