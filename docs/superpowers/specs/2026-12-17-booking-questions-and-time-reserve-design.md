# Booking questions and time reserve — design

Date: 2026-12-17  
Repos: `bookslot_ui`, `bookslot_server`  
Approved in session: list of per-service questions (required/optional flags); new booking wizard step after time; answers on calendar + email; time reserve extends occupancy; Redis lock + unique occupancy ticks for concurrent bookings.

## Problem

A photographer (or any solo operator) often needs two things a service does not have today:

1. **Questions before booking** — e.g. which location the client wants. Default off. If on, the guest must see those questions after picking a time.
2. **Time reserve after the appointment** — a 1 hour shoot at 13:00 with a 1 hour reserve must block 13:00–15:00 so the next client cannot book a slot that would require teleporting between locations.

The public API already rejects overlapping bookings (`assertNoOverlap` → `409 slot_conflict`) and the UI re-fetches availability before contact. That check-then-save path is **not** race-safe: two concurrent POSTs can both pass overlap and both save. There is no unique index on a slot and no workspace lock.

## Goal

- Owner can configure up to **5** booking questions per service, each independently required or optional.
- Guest answers appear on the calendar event and in the new-booking email. Question prompts are translated; **answers are never translated**.
- Owner can set a **time reserve** on a service (hours + minutes, default 0). Occupied window = `durationMinutes + bufferMinutes` from start.
- Two clients cannot keep the same overlapping window, including across API replicas, quickly.

## Out of scope

- Multiple-choice / dropdown question types
- More than 5 questions
- Translating guest answers
- Buffer before the appointment (after-only)
- Showing answers on the calendar grid chip
- Putting answers into web-push body
- Asking questions on admin-created reservations or busy blocks
- Native apps

## Decisions

| Topic | Decision |
|---|---|
| Questions shape | List of text questions on the treatment. Each: `id`, `promptByLocale`, `required` |
| Default | Feature off: empty list. Toggle off + empty list on save |
| Max questions | **5** |
| Prompt length | **200** characters (trimmed) |
| Answer length | **200** characters (trimmed) |
| Required vs optional | Per-question checkbox. New row defaults to required |
| Guest wizard | New step **after time, before contact**. Skip the step when the service has no questions |
| Order on guest step | All required first, then optional; within each group, admin list order |
| Answers on calendar | Event dialog, after Instagram/language. Question in owner locale, answer verbatim. Omit empty optional |
| Answers on email | Same pairs after Instagram. Prompt in recipient locale, answer verbatim |
| Push | Unchanged (short title/body) |
| Time reserve UI | Hours + minutes immediately after duration, default `0 / 0` |
| Occupancy | `[startsAt, startsAt + duration + buffer)` |
| Opening hours | Only **duration** must fit; buffer may extend past close |
| Snapshot | Reservation stores `bufferMinutes` and `bookingAnswers[]` (prompt map + answer) at booking time |
| Concurrency | Redis `SET NX` lock per workspace + unique occupancy ticks (15 min) in Mongo |
| Existing bookings | Missing `bufferMinutes` → `0`. Missing occupancy ticks → still caught by reservation overlap |

## Guest booking flow

`service → date → time → questions (if any) → contact → done`

After picking a time, if `treatment.bookingQuestions.length > 0`, advance to **questions**, not contact. Progress dots include the extra step only then.

Questions step:

- Title: “A few details” (`stepBookingQuestions`)
- `textarea` per question, prompt from `promptByLocale` via `pickLocalized`
- Section “Required” then “Optional” (hide a section if empty)
- Footer: Back (to time) + Continue (disabled until every required answer is non-blank after trim)
- Optional may be empty; those are not sent
- Body scrolls; footer stays pinned (same as contact)
- Continue goes to contact. Contact Back goes to questions when the service has questions, else time.

Server rejects the reservation if a required answer is missing (`400 booking_answer_required`). Over-long answer → `400 booking_answer_invalid`. Unknown `questionId` → `400 booking_answer_unknown`. Extra answers when the service has no questions → ignored.

## Admin service form

After duration hours/minutes:

- **Time reserve** hours + minutes (allow 0). Hint: a 1 hour shoot at 13:00 with 1 hour reserve blocks 13:00–15:00.

Before photos:

- Checkbox **Ask questions before booking**, default off.
- When on: list of rows (max 5). Each row: prompt input, “Required” checkbox, remove. “Add question” until 5.
- New row: required on, empty prompt, new `id` (`q_` + 10 hex chars).
- Toggle off or zero prompts on save → persist empty list (step hidden).
- Prompts are owner copy: `CopyTranslationsEditor` gets one field per question, `field: "bookingQuestion.{id}"`, `translateRole: "booking question prompt"`. Answers never enter that pipeline.

`combineDuration` stays min 15 for service length. Buffer uses a helper that **allows 0**, max `12 * 60` minutes.

## Occupancy math

```
occupiedMinutes(reservation) = durationMinutes + max(0, bufferMinutes)
occupiedEnd = startsAt + occupiedMinutes
overlap if startsAt < otherEnd && occupiedEnd > otherStart
```

Availability generation uses the **treatment being booked** (`duration + buffer`) against **each existing non-CANCELLED reservation’s snapshot** (`duration + buffer`, buffer default 0).

Busy blocks have `bufferMinutes = 0` unless we later add it (do not).

## Concurrent bookings (correct and fast)

Two layers. Hold the lock only around check + writes. Email/SMS/push stay async **after** unlock.

### 1. Redis mutex (speed)

Key: `bookslot:ws-book:{workspaceId}`  
`SET NX` with TTL **3 seconds**, same `RedisTemplate` as shop idempotency.

- Same workspace serializes; different workspaces run in parallel.
- Retry: up to 8 times, 25 ms apart (~200 ms). Still no lock → `409 slot_conflict`.
- Redis missing/down in tests or local: in-process stripe lock on `workspaceId` (same idea as `MfaLoginVerifyUserLock`, but keyed by workspace id, 256 stripes).
- Always `unlock` in `finally` (delete the Redis key we own; process lock is `synchronized` scope).

Apply the lock to:

- `requestReservation`
- `createAdminReservation`
- `createBusyBlocks` (lock once around the whole repeat loop)

Do **not** lock list/availability (read-only).

### 2. Mongo occupancy ticks (invariant)

Collection `bookslot_slot_occupancy`:

```
id
workspaceId
slotStart   // Instant, 15-minute aligned
reservationId
```

Unique compound index `{ workspaceId: 1, slotStart: 1 }`.  
Secondary index `{ reservationId: 1 }` for delete.

Tick helper (`BookslotSlotOccupancy`): given `startsAt`, `occupiedMinutes`, emit instants `startsAt, startsAt+15m, ...` while `< occupiedEnd`. `SLOT_MINUTES = 15` already exists.

Write path inside the lock:

1. `assertBookable` with occupied minutes (duration + buffer). Opening hours still use **duration only**.
2. Insert occupancy ticks (`insertMany` unordered). `DuplicateKeyException` → `409 slot_conflict`. Insert ticks **before** the reservation document.
3. Save reservation. If save fails after ticks, delete ticks for that `reservationId`.

Release occupancy ticks on:

- `delete` reservation
- `updateStatus` → `CANCELLED`

`PENDING` and `CONFIRMED` occupy. `CANCELLED` does not. `BLOCKED` occupies (busy blocks).

Existing reservations without ticks remain protected by overlap against reservation documents. New writes always create ticks.

Add Mongo index `{ workspaceId: 1, startsAt: 1 }` on `bookslot_reservations` (query used today is unindexed).

Widen overlap query window to `startsAt - 12h` .. `startsAt + occupiedMinutes + 12h` so a long previous buffer is visible.

## Data

**Treatment**

```
bufferMinutes: int                 // default 0, 0..12*60
bookingQuestions: [
  { id, promptByLocale, required }
]
```

**Reservation**

```
bookingAnswers: [
  { questionId, promptByLocale, answer }   // answer as typed, never translated
]
treatmentSnapshot.bufferMinutes            // default 0 if missing
```

**Public treatment DTO** includes `bufferMinutes` and `bookingQuestions` (needed by the wizard and availability).

**Create reservation request** adds `bookingAnswers: [{ questionId, answer }]`. Server snapshots `promptByLocale` from the live treatment. Client must not send prompt maps.

**Public reservation DTO** includes `bookingAnswers`.

## Validation (server)

| Case | Result |
|---|---|
| `bufferMinutes` < 0 or > 12×60 | `400 buffer_invalid` |
| > 5 questions | `400 booking_questions_invalid` |
| blank prompt on a question row | drop the row (not persisted) |
| prompt > 200 | `400 booking_questions_invalid` |
| duplicate question ids | `400 booking_questions_invalid` |
| required question, blank answer | `400 booking_answer_required` |
| answer > 200 | `400 booking_answer_invalid` |
| answer for unknown id | `400 booking_answer_unknown` |
| occupancy duplicate | `409 slot_conflict` |

## i18n

- Guest UI: `ui-strings.ts` — `stepBookingQuestions`, `bookingQuestionsRequired`, `bookingQuestionsOptional`, `errBookingAnswerRequired`.
- Admin: `bookslotTranslations.ts` — reserve label + hint, questions toggle + hint, add/remove, required checkbox, answers section title.
- Email: `newBooking.answersLabel` in all `email_*.properties`.
- Owner question prompts: existing Gemini owner-copy path. Guest answers: stored and displayed as-is.

Locales: `uk`, `ru`, `en`, `de`, `fr`, `es`, `pt-BR`, `cs`, `pl`.

## Testing (must)

- Occupancy tick generation (duration, duration+buffer, not including occupiedEnd).
- Overlap: 13:00 / 60 min + buffer 60 blocks 14:00 start; 15:00 start is free.
- Availability hides those starts.
- Opening hours: 16:00 / 60 min duration with 60 buffer and close 17:00 is **allowed**.
- Concurrent `requestReservation` for the same start: one 201, one 409 (thread test with real lock + occupancy, Redis mocked SET NX).
- Required answer missing → 400.
- Optional blank omitted from stored answers and email.
- Calendar DTO returns answers; email template includes them; answers not passed through translator.
- Cancel/delete frees ticks so the slot is bookable again.

## Files (expected)

Server: treatment/reservation models + DTOs; `BookslotSlotOccupancy` helper; occupancy document + repository; workspace booking lock; `BookslotReservationPolicy` / `BookslotAvailabilityService` / `BookslotReservationService`; `OwnerCopyTranslationService`; email template + properties; tests.

UI: types, APIs, admin services page, `CopyTranslationsEditor` field list, `BookingSheet` questions step, `CalendarEventDialog`, i18n + tests.
