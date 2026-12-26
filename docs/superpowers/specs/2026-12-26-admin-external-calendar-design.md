# Bookslot admin external calendar (CalDAV + Google)

**Date:** 2026-12-26  
**Repos:** `bookslot_ui`, `bookslot_server`  
**Audience:** salon / studio admins (`SALON_OWNER`, `SALON_ADMIN`, `STAFF`, platform admins)  
**Not for:** public clients / patrons

## Problem

Owners already manage visits in the in-app Outlook-style calendar. Those events do not appear on the phone they actually carry (Google Calendar or iOS Calendar). `/admin/integrations` is a Czech placeholder (Google Reserve / Meta toggles, QR). Login Google OAuth exists and must not be reused as Calendar API access.

## Goal

A workspace-level **outbound** calendar integration so Bookslot reservations (pending, confirmed, no-show, busy blocks) appear in:

1. A dedicated Google Calendar named **Bookslot** (OAuth, live push).
2. iPhone / other CalDAV clients (Apple Calendar, DAVx⁵, Thunderbird) via a real CalDAV collection.

Success: an owner connects Google and sees a new event in calendar `Bookslot` within seconds of a booking; the same owner pastes CalDAV URL + app password into iOS Calendar and sees the same events; cancelling or deleting a visit removes it from Google and from the next CalDAV fetch.

## Out of scope (YAGNI)

- Client / patron calendar invites or `.ics` email attachments
- Two-way sync (phone-created events blocking Bookslot slots)
- CalDAV `PUT` / `DELETE` / `MKCALENDAR` mutating Bookslot (must `403`)
- Outlook Graph, Apple EventKit native SDK, CalDAV write, Webcal-only shortcut as the iOS path
- Sharing one Google connection across workspaces
- Selecting an existing Google calendar (always create/use `Bookslot`)
- Staff-per-person calendars (Team nav is hidden)
- Replacing in-app `AdminCalendar`

## Decisions

| Topic | Decision |
|---|---|
| Who | Admin / workspace only |
| Direction v1 | Bookslot → external only |
| Google | OAuth Calendar API, dedicated calendar display name `Bookslot` |
| iPhone / others | CalDAV read (RFC 4791 subset Apple needs), not a public `.ics` URL as the primary iOS path |
| Events | `PENDING`, `CONFIRMED`, `NO_SHOW`, `BLOCKED`. `CANCELLED` and deleted reservations are omitted and deleted from Google |
| Event text | Full card: service title, given + family name, phone, status |
| Source of truth | `bookslot_reservations` in Mongo. No third event store |
| Connection | Per workspace, not per login |
| CalDAV auth | HTTP Basic; username = `hostLabel`; password = one-time calendar token (not account password) |
| Google tokens | Refresh token encrypted at rest with existing `TotpSecretCipher` / `MFA_TOKEN_ENCRYPTION_KEY` |
| Booking path | External sync must not fail a reservation create/update/delete |
| UI | Replace placeholder content on `/admin/integrations`; add that href to admin nav Settings group after Billing |
| Nav | No `next/link` on the page; `<a href>` / existing chrome |
| Copy | `useBookslotTranslation()`; no hardcoded Czech on the page |
| Google login OAuth | Unchanged. Calendar uses its own redirect URI and `calendar` scope |

## Architecture

One mapper: `BookslotReservation` + workspace timezone → `CalendarEvent` (`uid`, `startsAt`, `endsAt`, `summary`, `description`, `status`).

Two adapters share that mapper:

1. **GoogleCalendarPublisher** — on reservation write, insert/patch/delete the Google event. Store `googleCalendarEventId` on the reservation.
2. **CalDAV** — live read from Mongo. Collection `getctag` changes when reservations or the calendar token version change.

Trigger: after successful save in `BookslotReservationService` (`requestReservation`, `createAdminReservation`, `createBusyBlocks`, `updateStatus`, `delete`) enqueue sync on the existing booking notify `TaskExecutor`. Catch and log failures.

## CalendarEvent contract

```
uid = "reservation-" + reservation.id + "@bookslot"
dtStart = reservation.startsAt
dtEnd = startsAt + durationMinutes (from treatmentSnapshot; default 30 if missing)
summary = BLOCKED ? guestGivenName (busy note) : "{serviceTitle} — {given} {family}".trim
description lines (LF):
  Service: {serviceTitle}
  Client: {given} {family}
  Phone: {guestPhone or "—"}
  Status: {PENDING|CONFIRMED|NO_SHOW|BLOCKED}
timezone = workspace.ianaTimeZone or "UTC"
serviceTitle = titlesByLocale.uk or .en or first non-blank
omit from feeds when status == CANCELLED
```

ICS `STATUS`: `TENTATIVE` if PENDING, else `CONFIRMED`. `TRANSP:OPAQUE`. `UID` stable.

## CalDAV (read subset)

Paths:

- `/.well-known/caldav` → `301` `/caldav/`
- `/caldav/{workspaceId}/` — principal / calendar-home (Depth 0)
- `/caldav/{workspaceId}/calendar/` — calendar collection
- `/caldav/{workspaceId}/calendar/{uid}.ics` — one VEVENT

Methods:

| Method | Behavior |
|---|---|
| `OPTIONS` | `DAV: 1, 3, calendar-access`; `Allow: OPTIONS, PROPFIND, REPORT, GET, HEAD` |
| `PROPFIND` | `current-user-principal`, `calendar-home-set`, `displayname`, `resourcetype`, `getctag` (`http://calendarserver.org/ns/`), `getetag`, `supported-calendar-component-set` |
| `REPORT` | `calendar-query` and `calendar-multiget`; honor `time-range` when present; default window **now − 90 days** through **now + 400 days** |
| `GET`/`HEAD` | collection or single `.ics` |
| `PUT`/`DELETE`/`MKCALENDAR`/`PROPPATCH` | `403` with body `write_disabled` (DAV error XML acceptable) |

Auth: HTTP Basic. Compare password to stored BCrypt hash of the calendar token. Username must equal the workspace `hostLabel`. Wrong credentials → `401` + `WWW-Authenticate: Basic realm="Bookslot CalDAV"`.

CSRF ignored for `/caldav/**` and `/.well-known/caldav`. These paths are **not** JWT session routes. Rate-limit like other anonymous auth (reuse `AuthAbuseFilter` path allow-list only if it does not block PROPFIND; if it does, exclude `/caldav/**` from abuse filters that assume POST login).

No extra Maven CalDAV library. Hand-built XML + ICS. Do not add ical4j.

## Google Calendar

Config (`application-dev.yml` / prod):

```
bookslot.google-calendar.client-id
bookslot.google-calendar.client-secret
bookslot.google-calendar.redirect-uri
```

Fallback: if client-id blank, reuse `oauth.google.client-id` / `client-secret` but **redirect-uri remains the calendar-specific one**.

Redirect: `GET /api/v1/bookslot/admin/calendar/google/callback` (CSRF ignored). Start: authenticated `POST /api/v1/bookslot/admin/calendar/google/start` with `{ "workspaceId" }` returning `{ "authorizationUrl" }`.

OAuth: `scope=https://www.googleapis.com/auth/calendar`, `access_type=offline`, `prompt=consent`, `state` = signed workspaceId + CSRF nonce (session cookie or existing OAuth state pattern).

After code exchange:

1. Decrypt/store refresh token via `TotpSecretCipher`.
2. If `googleCalendarId` empty, `calendars.insert` with `summary=Bookslot`.
3. Mark connection `connected`.
4. Backfill: push non-cancelled reservations in the default CalDAV window.

Disconnect: revoke token best-effort, clear tokens and calendar id, clear `googleCalendarEventId` on reservations (do not delete the Google calendar remotely — owner may still have history).

Publisher: if not connected, no-op. If Google returns 401, refresh; if still failing, set `googleStatus=error` and `googleLastError` (short code, no token).

Do not add the Google Calendar Java client library. Use `RestTemplate` / existing HTTP client, same style as `GoogleOAuthClient`.

## Persistence

New document `bookslot_calendar_connections` (`BookslotCalendarConnection`):

- `workspaceId` (id)
- `caldavTokenHash` (BCrypt, nullable until generated)
- `caldavTokenVersion` (int, bump on rotate — drives `getctag`)
- `googleRefreshTokenCipher` (nullable, `v1:` prefix from TotpSecretCipher)
- `googleCalendarId`
- `googleEmail`
- `googleStatus` (`disconnected` \| `connected` \| `error`)
- `googleLastError`
- `updatedAt`

Reservation field: `googleCalendarEventId` (String, nullable).

## Admin HTTP API (JWT + existing roles)

All under `/api/v1/bookslot/admin/calendar`, `BookslotWorkspaceGuard`.

| Method | Path | Result |
|---|---|---|
| GET | `/connection?workspaceId=` | Status DTO (no secrets, no token hash) |
| POST | `/caldav/token` body `{workspaceId}` | `{ serverUrl, username, password, tokenVersion }` password **only** on this response |
| POST | `/google/start` | `{ authorizationUrl }` |
| GET | `/google/callback` | exchange code, redirect to UI `/admin/integrations?google=connected` or `?google=error` |
| POST | `/google/disconnect` | clear Google fields |

`CalendarConnectionDto`:

- `workspaceId`
- `caldavConfigured` (boolean)
- `caldavUsername` (hostLabel)
- `caldavServerUrl` (absolute, from configured API public origin + `/caldav/{workspaceId}/calendar/`)
- `caldavTokenVersion`
- `googleStatus`
- `googleEmail` (nullable)
- `googleCalendarId` (nullable)
- `googleLastError` (nullable)

Public API origin: reuse existing frontend/API base config used for OAuth redirect (do not hardcode production host in Java). Property `bookslot.google-calendar.public-api-origin` e.g. `http://localhost:9999`.

## UI

Route: existing `/admin/integrations`.

Nav: Settings group, immediately after `/admin/billing`, href `/admin/integrations`.

Labels (en, and real translations for every `APP_LOCALES` — catalog integrity must stay green):

- Nav: Integrations / Інтеграції / Integrace / …
- Page title = nav label
- Google card: Connect Google Calendar, Connected as {email}, Disconnect, error text
- CalDAV card: Server, Username, Generate password, Rotate password, copy buttons, short iOS steps
- Keep the booking URL + QR block below (already on the page); remove Google Reserve / Meta checkboxes

Password from `POST .../caldav/token` is shown once in a field; refresh of the page does not show it again (`caldavConfigured` true, no password).

Loading / error: `t.common.loading`, `p.text-sm text-red-600`.

Glass panels, `btn-primary` for Connect / Generate.

Query `google=connected` / `google=error` after OAuth redirect: toast or inline banner, then strip query via `history.replaceState` (do not invent a toast library).

## Security

- Calendar token ≠ login password
- Token shown once; stored only as BCrypt
- Refresh token encrypted
- CalDAV is HTTPS in prod (assume existing TLS); Basic is acceptable
- Do not log tokens, authorization codes, or ICS bodies with phones at INFO
- GET connection DTO never includes `password` or refresh token

## Error handling

- Booking APIs ignore publisher exceptions
- Google disconnect is idempotent
- Invalid CalDAV credentials 401
- Unknown workspace CalDAV path 404
- OAuth denied → redirect `google=error`

## Testing

TDD on server mapper, ICS, CalDAV XML/auth, connection token rotate, Google client with mocked HTTP, reservation service enqueue (verify publisher called, verify booking still saves if publisher throws).

UI: i18n keys, nav href list, connection DTO mapping, integrations page copy not Czech when locale is `en`/`uk` (vitest on helpers; page can be tested via string catalog + a small presenter if the page stays thin).

## Default window

CalDAV default and Google backfill: `Instant.now() - 90 days` through `Instant.now() + 400 days`.
