# Task 4 report: CalDAV read protocol + security

## Status

DONE

## TDD Evidence

### RED

Command:

```
/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn -o -Dtest=CaldavServiceTest,PublicEndpointPolicyTest test
```

(cwd: `bookslot_server/.worktrees/feat-admin-external-calendar`)

Result: BUILD FAILURE (testCompile). Expected reason: `CaldavService` / `CaldavResponse` not yet created.

```
[ERROR] .../CaldavServiceTest.java:[47,13] cannot find symbol
  symbol:   class CaldavService
```

(1 compile error. Policy assertions were in the same compile unit failure.)

### GREEN

```
/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn -o -Dtest=CaldavServiceTest,CaldavControllerTest,PublicEndpointPolicyTest test
```

```
[INFO] Tests run: 4, Failures: 0, Errors: 0, Skipped: 0 -- in ...PublicEndpointPolicyTest
[INFO] Tests run: 4, Failures: 0, Errors: 0, Skipped: 0 -- in ...CaldavControllerTest
[INFO] Tests run: 7, Failures: 0, Errors: 0, Skipped: 0 -- in ...CaldavServiceTest
[INFO] Tests run: 15, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
```

## Files changed

Created in server worktree:

- `CaldavResponse.java`, `CaldavXml.java`, `CaldavService.java`
- `CaldavFilter.java`, `CaldavController.java`, `CaldavFilterRegistration.java`
- `CaldavServiceTest.java`, `CaldavControllerTest.java`

Modified:

- `PublicEndpointPolicy.java` + test — anonymous + CSRF `/caldav/**`, `/.well-known/caldav`; CSRF ignore Google calendar callback
- `SecurityConfig.java` — permit anonymous CalDAV paths via policy; CORS `HEAD`, `PROPFIND`, `REPORT`; `CaldavFilter` after JWT

UI repo: report only (this file). No UI production changes.

## Behavior implemented

- HTTP Basic; username must equal workspace `hostLabel`; password via `CalendarTokenService.matches`.
- Wrong/missing credentials → 401 + `WWW-Authenticate: Basic realm="Bookslot CalDAV"`.
- Unknown workspace → 404.
- `OPTIONS` advertises `DAV: 1, 3, calendar-access` and Allow without `PUT`.
- `PUT`/`DELETE`/`MKCALENDAR`/`PROPPATCH` → 403 body `write_disabled`.
- `PROPFIND`/`REPORT` 207 XML (DAV: + CalDAV + Apple `getctag`).
- `getctag` = `tokenVersion + "-" + latest reservation updatedAt epoch millis` (0 if none).
- `getetag` = `updatedAt` millis or `id-status`.
- Default window `now-90d` .. `now+400d`; cancelled reservations omitted from events.
- GET `.ics` via `IcsSerializer.calendar`; `/.well-known/caldav` → 301 `/caldav/`.
- `CaldavFilter` handles PROPFIND/REPORT (and other CalDAV methods); servlet registration disabled so it runs once in the security chain.
- `AuthAbuseFilter` already `SKIP`s paths without `/api/`, so CalDAV PROPFIND is not rate-classified as login. No extra exclusion added.

## Commit

`8945d14` feat: serve read-only CalDAV for workspace calendars

## Self-review

- Brief tests copied (`options`, `put`, `report` omit cancelled, unauthorized, well-known, policy paths).
- Reused `CalendarEventMapper` / `IcsSerializer`; no ical4j.
- No Google publisher or admin REST beyond CSRF ignore for the callback path.
- REPORT does not parse `calendar-multiget` href lists; it returns the default window (enough for Apple calendar-query sync).

## Concerns

1. **REPORT calendar-multiget** is not href-filtered; clients that request a subset still get the full window.
2. **Principal vs calendar PROPFIND** is path-heuristic (`/calendar` substring).
3. **`updatedAt` as `LocalDateTime`** converted with `ZoneOffset.UTC` for ctag/etag.
4. **OPTIONS is unauthenticated**; writes still require Basic then 403.
5. **Filter + controller** both can serve GET/OPTIONS; production filter consumes the request first.

---

## Important review fixes (TDD)

Honored CalDAV `REPORT` body: `time-range` clamped to now-90d..now+400d; `calendar-multiget` href/UID filter; absent elements still dump the default window. Covering GET tests: collection `text/calendar`, `{uid}.ics`, unknown UID 404, HEAD empty body. No Google publisher; no CaldavService split.

### RED

Command:

```
/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn -o -Dtest=CaldavServiceTest,CaldavControllerTest,PublicEndpointPolicyTest test
```

(cwd: `bookslot_server/.worktrees/feat-admin-external-calendar`)

Result: BUILD FAILURE. Expected: REPORT still ignored body.

```
CaldavServiceTest.report_narrowTimeRange_queriesRequestedWindow
  expected: <2026-12-20T00:00:00Z> but was: <2026-09-27T12:00:00Z>
CaldavServiceTest.report_calendarMultiget_filtersByHrefUid
  expected: <false> but was: <true>
```

GET/HEAD tests passed immediately (behavior already implemented in Task 4). Clamp-wide-range test also passed on RED because the old code always queried the default window.

### GREEN

Same command.

```
[INFO] Tests run: 4, Failures: 0, Errors: 0, Skipped: 0 -- in ...PublicEndpointPolicyTest
[INFO] Tests run: 4, Failures: 0, Errors: 0, Skipped: 0 -- in ...CaldavControllerTest
[INFO] Tests run: 15, Failures: 0, Errors: 0, Skipped: 0 -- in ...CaldavServiceTest
[INFO] Tests run: 23, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
```

### Commit

`fix: honor CalDAV REPORT range and test GET ics`
