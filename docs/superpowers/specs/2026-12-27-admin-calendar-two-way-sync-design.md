# Bookslot two-way calendar sync (Busy in, visits out)

**Date:** 2026-12-27  
**Repos:** `bookslot_ui`, `bookslot_server`  
**Supersedes (direction only):** outbound-only rule in `2026-12-26-admin-external-calendar-design.md`. That spec remains the baseline for mapper, CalDAV read subset, dedicated Google calendar name `Bookslot`, token storage, and admin connection API. This spec adds inbound Busy, CalDAV write for non-visits, Google push notifications, and security hardening required before writes are enabled.  
**Audience:** salon / studio admins who already manage the workspace calendar (`SALON_OWNER`, `SALON_ADMIN`, platform `ADMIN` / `SUPERADMIN`).  
**Not for:** public clients / patrons. **Not for:** `STAFF` issuing CalDAV passwords or starting/disconnecting Google.

## Problem

v1 calendar integration is outbound-only. Owners see Bookslot visits on iPhone / Google, but events they create on that same Bookslot calendar do not block online booking. Enabling naive two-way sync would let a phone delete or reschedule **visits** (fraud and accidents). The product need is: personal/salon Busy on the connected Bookslot calendar occupies slots; visits remain owned by Bookslot.

## Goal

Workspace-level **two-way** sync on the dedicated Bookslot calendar only:

1. **Visits** (pending, confirmed, no-show) originate in Bookslot, appear on Google and CalDAV as normal events, and are **read-only** on the phone.
2. **Busy** originates either in Bookslot admin or on the phone/Google Bookslot calendar; create/update/delete on either side converges.
3. Google uses **push** (`events.watch`); CalDAV accepts **PUT/DELETE** for Busy only.

Success:

- Owner creates “Lunch” on iPhone in the Bookslot CalDAV account → within the same request/response cycle a `BLOCKED` row exists and free slots in that interval are unbookable.
- Owner creates an event on Google calendar `Bookslot` → after the watch notification is processed, same Busy behavior in Bookslot.
- Owner deletes that Busy in admin → it disappears from Google and from the next CalDAV fetch.
- Owner deletes or drags a **visit** on the phone → Bookslot visit unchanged; the phone copy is restored from Bookslot.
- A Busy that overlaps a confirmed visit is stored; the visit is not moved, cancelled, or rewritten.

## Out of scope (YAGNI)

- Picking extra Google/iCloud calendars (dedicated Bookslot calendar only; picker is a later spec)
- Client / patron invites or email `.ics`
- Outlook Graph, EventKit SDK
- Staff-per-person calendars
- First-class RRULE editor in Bookslot (phone keeps the rule; we store expanded instances)
- Replacing in-app `AdminCalendar`
- Sharing one Google connection across workspaces
- Mutating visit fields (client, service, status, payment) from the phone

## Decisions

| Topic | Decision |
|---|---|
| Calendar set | Only the dedicated Bookslot Google calendar and the Bookslot CalDAV collection |
| Visits from phone | Read-only. CalDAV `PUT`/`DELETE` on visit UID → `403`. Google change to a visit event → ignore inbound, **re-push** Bookslot state |
| Phone / Google foreign events | Upsert `BLOCKED` Busy (`calendarOrigin=EXTERNAL`) |
| Admin-created Busy | Already `BLOCKED`; push as `KIND=BUSY`; phone may edit/delete |
| Recurrence | Expand instances in default window (now − 90 days … now + 400 days) into separate `BLOCKED` rows sharing `recurrenceMasterUid` |
| Overlap Busy ∩ visit | Import Busy anyway; do not conflict-fail the visit; occupy **only free** occupancy ticks |
| Channels | CalDAV write + Google `events.watch` (not poll-only) |
| Google OAuth scope | Prefer `https://www.googleapis.com/auth/calendar.app.created`. If watch/list/insert on the app-created calendar is impossible with that scope, document the gap in implementation notes and do **not** silently widen to full `calendar` without a spec change |
| OAuth state | Signed or session-bound nonce with TTL (fix unsigned `workspaceId.nonce` from v1) |
| Connection roles | `SALON_OWNER`, `SALON_ADMIN`, platform admins only. `STAFF` cannot issue/rotate CalDAV token or Google start/disconnect |
| Disconnect Google | `channels.stop`, revoke, clear tokens/watch/syncToken. **Keep** `EXTERNAL` Busy rows (slots stay blocked until admin deletes them) |
| CalDAV rotate | Old password dies; Busy rows in Mongo stay |
| Webhook | HTTPS URL from config only; channel secret hashed at rest; constant-time compare; notification is a trigger, not event truth |
| Booking path | Inbound/outbound sync failures must not fail reservation HTTP |

## Architecture

One mapper (existing `CalendarEvent`) plus origin metadata.

Three adapters:

1. **GoogleCalendarPublisher** (outbound) — insert/patch/delete; private extended property `bookslotKind` = `VISIT` \| `BUSY` and `bookslotReservationId`.
2. **GoogleCalendarWatch** (inbound) — `events.watch` on `googleCalendarId` only; webhook enqueues `events.list` + `syncToken`.
3. **CalDAV** — existing read subset **plus** `PUT`/`DELETE` for non-visit resources.

Loop break: inbound events with `KIND=VISIT`, UID `reservation-{id}@bookslot` matching a non-`BLOCKED` reservation, or Google private property visit → never create Busy; restore outbound if the payload drifted.

Trigger outbound: after successful save in `BookslotReservationService` (unchanged enqueue). Trigger inbound: CalDAV `handle` (sync in request) or Google webhook (async after 200).

## Event identity

**UID (CalDAV / ICS):** `reservation-{bookslotReservationId}@bookslot` for every row we created (visits and admin Busy). External CalDAV events keep the client UID in `externalEventUid`; Bookslot id is our `rsv_…`.

**Google:** `googleCalendarEventId` on the row; private properties as above. Inbound Google events without our properties use `event.id` as `externalEventUid`.

**Kinds on the wire**

- ICS: `X-BOOKSLOT-KIND:VISIT` or `BUSY`; `CATEGORIES:BOOKSLOT-VISIT` or `BOOKSLOT-BUSY`
- Visit `SUMMARY`: `{service} — {given} {family}` (existing mapper)
- Busy `SUMMARY`: guest given name / note (admin) or sanitized external title (max 200 chars, strip control chars, no ICS injection)

**All-day:** treat as `[local date 00:00, next local date 00:00)` in workspace `ianaTimeZone`.

**Cancelled visits:** omit from feed and delete from Google (existing). External Busy is independent.

## Persistence

Extend `BookslotReservation`:

- `calendarOrigin`: `BOOKSLOT` \| `EXTERNAL` (default `BOOKSLOT` for all existing rows)
- `externalEventUid`: String, nullable
- `externalSource`: `NONE` \| `CALDAV` \| `GOOGLE` (default `NONE`)
- `recurrenceMasterUid`: String, nullable

Unique index for inbound instances: `workspaceId + externalSource + externalEventUid + startsAt` where `externalEventUid` is present. Upsert on that key.

Extend `BookslotCalendarConnection`:

- `googleSyncToken` (nullable; treat as secret-ish, do not put on DTO)
- `googleChannelId`, `googleResourceId`
- `googleChannelTokenHash` (BCrypt or HMAC of channel token; plaintext only sent to Google `watch`)
- `googleChannelExpiration` (Instant)

GET connection DTO still has **no** secrets, hashes, sync tokens, or channel tokens.

## Occupancy

Existing ticks remain unique per slot start per workspace. That unique key **must not** reject Busy that overlaps a visit.

Rule for `BLOCKED` upsert:

1. Save the reservation row always (unless validation fails: missing interval, insane duration).
2. Compute ticks for the Busy interval (buffer 0).
3. Persist ticks that are **not** already occupied by another reservation. If a tick belongs to this same Busy id (update), replace as today.
4. Never delete or rewrite ticks owned by a visit in order to store Busy.
5. Two Busys on the same tick: second Busy occupies only still-free ticks; both rows remain visible. Public booking stays blocked if **any** tick is occupied.

Visits keep current occupy-or-`slot_conflict` behavior among visits.

Duration: from `DTEND - DTSTART` (all-day = local midnights). Reject shorter than 1 minute. Cap a single imported event at **7 days**; longer → CalDAV `403` / skip Google item + log. Multi-day all-day events expand to one Busy per local day inside the default window, still under the 7-day cap per source event.

## CalDAV write

`Allow` becomes: `OPTIONS, PROPFIND, REPORT, GET, HEAD, PUT, DELETE`.

| Method | Visit UID / KIND=VISIT | Other UID |
|---|---|---|
| `PUT` | `403` + `write_disabled` (visit unchanged) | Upsert EXTERNAL Busy |
| `DELETE` | `403` | Delete matching Busy rows (if resource is recurrence master without `RECURRENCE-ID`, delete all with that `recurrenceMasterUid` or `externalEventUid`) |
| `MKCALENDAR` / `PROPPATCH` | `403` | `403` |

Limits: max body **256 KiB** (413); one `VEVENT` per PUT (415/403 if more); rate-limit `/caldav/**` **before** BCrypt; dummy hash cost on unknown workspace; same `401` for unknown workspace, wrong user, wrong password.

Advertise `current-user-privilege-set` so clients know the collection is writable, but visit resources still 403.

Parse ICS without XML entity expansion. Expand `RRULE` + `EXDATE` in the default window only. Ignore `VALARM`, attachments, `VTODO`.

Sanitize `SUMMARY`/`DESCRIPTION` for Busy; **do not** copy attendee emails or conference URLs into Mongo beyond title + times.

## Google watch

After connect (and on reconnect if channel missing/expired):

1. `events.watch` on `googleCalendarId` only, `type=web_hook`, `address` = configured HTTPS `bookslot.google-calendar.watch-url` (not request-controlled).
2. Generate 32-byte channel token; send to Google; store hash; store channel id, resource id, expiration.
3. Renew job **before** expiration (e.g. 24h ahead): `channels.stop` old, watch new with a **new** token.
4. Disconnect: `channels.stop` best-effort then clear watch fields.

Webhook `POST` (permitAll, CSRF ignored, **not** JWT):

1. Require `X-Goog-Channel-ID`, `X-Goog-Channel-Token`, `X-Goog-Resource-State`.
2. Lookup connection by channel id; constant-time compare token to hash. Fail → `401`, no API calls.
3. `sync` handshake → `200`, no list.
4. Else `200` immediately; enqueue incremental sync.
5. Incremental: `events.list` with `syncToken` (or full window if none / HTTP 410). Process items as in data flow below.
6. Rate-limit webhook path separately from CalDAV.

Do not trust notification body for event fields. Do not log headers that contain the channel token.

Authorization URL uses the narrowed scope. Login Google OAuth remains `openid email profile` on its own redirect.

OAuth calendar `state`: HMAC or existing login-style cookie nonce, TTL ≤ 10 minutes, single use. Callback still not an open redirect (`frontendIntegrationsUrl` from config).

## Inbound processing (shared)

For each changed external event:

1. If identified as VISIT → if cancelled/deleted or times/title differ from Mongo, **re-push** Bookslot; never update Mongo visit from this payload.
2. If cancelled/deleted and mapped Busy → delete those `BLOCKED` rows and their ticks (only ticks owned by those ids).
3. If timed/all-day Busy → upsert `BLOCKED` `EXTERNAL` with sanitized title, origin source Google or CalDAV, occupy free ticks only.
4. Recurrence master: replace instance set in window for that `recurrenceMasterUid` (delete instances no longer in expansion; insert new).
5. Skip cancelled visits already omitted.

## Admin UI

- Calendar grid: existing visit vs Busy styling. External Busy uses the event title as the Busy label.
- Delete/edit Busy in dialog works for `EXTERNAL` and `BOOKSLOT` Busy; visits unchanged.
- Integrations copy: visits are not editable on the phone; other events on the Bookslot calendar become Busy; STAFF does not see token generate if API forbids it.
- No calendar multi-select in v1.

## Error handling

- Publisher/watch exceptions: log, set `googleStatus=error` + short `googleLastError`, booking HTTP succeeds.
- Visit revert push: retry with backoff on the notify executor; Mongo visit times stay source of truth.
- CalDAV: 401 / 403 / 413 / 415 as above; 404 unknown `.ics` GET.
- Webhook always short-circuits after auth; work on `bookingNotifyExecutor` or equivalent.
- Full Google resync on 410 must be idempotent on the unique inbound index.

## Testing

Server (behavior):

- PUT Busy → `BLOCKED` + free ticks occupied; public availability closed on those ticks.
- PUT visit UID → 403; visit `startsAt` unchanged.
- DELETE Busy → row gone; DELETE visit → 403.
- RRULE in window → N rows, one `recurrenceMasterUid`; delete master UID → all gone.
- Busy overlapping confirmed visit → both exist; visit fields unchanged; visit ticks untouched.
- Google/CalDAV VISIT payload does not insert Busy.
- Google shifted VISIT → publisher called with Mongo times.
- Webhook missing/wrong token → 401 and **zero** Calendar HTTP client calls; valid non-sync → enqueue list; `sync` → no list.
- Body > 256 KiB → 413; CalDAV rate limit test.
- Authorization URL contains `calendar.app.created` (not full `calendar` unless spec amended).
- STAFF token/start → 403; owner succeeds.
- Disconnect stops channel, clears secrets from DTO/storage, EXTERNAL Busy remain.
- Reservation create succeeds if watch/push throws.

UI: i18n for the new integrations sentences; Busy title from external event in calendar block; catalog integrity.

## Security checklist (must land with the feature)

- CalDAV rate limit before bcrypt; body cap; dummy bcrypt; HTTPS origin in prod
- Channel token hashed; constant-time; config-only webhook URL
- No STAFF calendar credential APIs
- No visit mutation from inbound
- No full-account calendar read (Bookslot calendar id only)
- No secrets on connection DTO or INFO logs
- Signed/TTL OAuth state
- Occupancy unique index preserved (Busy never steals visit ticks)

## Default window

Unchanged: `Instant.now() - 90 days` through `Instant.now() + 400 days` for CalDAV default, Google backfill, recurrence expansion, and full resync.
