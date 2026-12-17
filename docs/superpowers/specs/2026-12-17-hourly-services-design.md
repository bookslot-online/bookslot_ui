# Hourly-rate services — design

Date: 2026-12-17  
Repos: `bookslot_ui`, `bookslot_server`  
Approved in session: nested `pricing` object (approach 2); guest range min–max; 30-minute duration step; duration picked after service before date; start grid 15 minutes; block must fit the same day’s opening hours; catalog shows rate “X / hour”; buffer is a **different** feature — compose, do not implement.

## Problem

Every treatment is a fixed price for a fixed duration. A photographer cannot sell “3 or 4 hours at an hourly rate”: the guest cannot choose length, availability is computed for one duration, and the public create path ignores client duration.

## Goal

The owner can mark a service as **hourly**. The guest picks how long they need (30-minute steps inside a min–max range), sees the total, then picks a date/time that actually fits that block. Existing fixed services stay unchanged.

Success: a published hourly service “Photo session, 1 500 Kč / hour, 1–6 hours” can be booked for 3.5 hours; the calendar, email, and snapshot show 3.5 hours and 5 250 Kč; a 4-hour request on a day that only has a 2-hour gap shows no slot.

## Out of scope

- Buffer / time reserve / booking questions (other agent; see composition)
- Overnight or past-close endings
- Packages (1h / 2h / 3h as named SKUs)
- Per-service duration step other than 30 minutes
- Hourly mode in onboarding (v1 stays FIXED)
- Multiple rates, weekend rates, travel fees, deposits
- New Mongo collections
- Guest pay-online for the computed total (Bookslot still does not charge the guest for the visit)

## Decisions

| Topic | Decision |
|---|---|
| Schema | Nested `pricing` on `BookslotTreatment`. Root `priceMinorUnits` / `durationMinutes` are **legacy mirrors** only |
| Modes | `FIXED` \| `HOURLY`. Missing `pricing` on old docs ⇒ `FIXED` from root fields |
| Hourly amount | `pricing.amountMinorUnits` = rate **per 60 minutes** |
| Guest duration | Inclusive range `minDurationMinutes`…`maxDurationMinutes`, step **30** (constant, not stored) |
| When guest picks length | After service, before date |
| Start grid | Existing 15-minute slot grid |
| Opening hours | Chosen **duration** must start and end inside that day’s hours. Buffer (other feature) may spill past close |
| Catalog price | Rate + per-hour suffix, not “from” |
| Catalog duration | Range `min–max`, e.g. `1–6 год` |
| Booking total | `round(rate × durationMinutes / 60)` nearest minor unit |
| Snapshot | Sale line: actual duration, computed total, `pricingMode`, `hourlyRateMinorUnits` if HOURLY |
| Public create | HOURLY **requires** `durationMinutes`; FIXED ignores client duration |
| Admin calendar | Duration = from–to as today; HOURLY from–to must be a valid step in range |
| Onboarding | FIXED only; payload includes `pricing` |
| Currency | Stays on treatment root, not inside `pricing` |
| Defaults (new hourly) | min **60**, max **240** minutes |

## Composition with time reserve

Do **not** add `bufferMinutes` or occupancy ticks in this work.

If those fields/helpers already exist when implementing:

- Occupied window for overlap and slot generation = chosen duration + `max(0, bufferMinutes)`
- Opening-hours check = chosen duration only
- Snapshot copies `bufferMinutes` as that feature specifies

If they do not exist: occupied window = chosen duration, as today.

## Data model

### `BookslotTreatmentPricing` (embedded on `bookslot_treatments`)

```text
mode: "FIXED" | "HOURLY"          // required once pricing is present
amountMinorUnits: long            // > 0; FIXED = visit total, HOURLY = per hour
durationMinutes: Integer          // FIXED only; 15…720
minDurationMinutes: Integer       // HOURLY only; 30…720; multiple of 30
maxDurationMinutes: Integer       // HOURLY only; ≥ min; ≤ 720; multiple of 30
```

Constants (code, not DB):

- `STEP_MINUTES = 30`
- `MIN_HOURLY_MINUTES = 30`
- `MAX_BOOKABLE_MINUTES = 12 * 60` (720) — same cap as current reservation duration

Invalid combinations → `400 pricing_invalid` on admin save.

### Resolve (read path)

```text
if treatment.pricing != null && mode in {FIXED, HOURLY}:
  use pricing
else:
  FIXED { amount = root.priceMinorUnits, duration = root.durationMinutes }
```

### Persist (write path)

Always write `pricing`. Also keep root mirrors so unread call sites do not explode during rollout:

| Mode | Root `priceMinorUnits` | Root `durationMinutes` |
|---|---|---|
| FIXED | amount | duration |
| HOURLY | amount (rate) | minDuration |

Do not treat root fields as source of truth once `pricing` exists.

### `ReservationTreatmentSnapshot`

Keep `priceMinorUnits` (computed **total**) and `durationMinutes` (actual booked minutes). Add:

- `pricingMode`: `FIXED` \| `HOURLY`
- `hourlyRateMinorUnits`: copy of rate when HOURLY, else `0`

Do **not** embed the catalog `pricing` object. The booking is already resolved.

Busy blocks: unchanged (`price 0`, no hourly mode).

## Quote

```text
FIXED:  total = amountMinorUnits
HOURLY: total = round(amountMinorUnits * durationMinutes / 60.0)
        // Java: Math.round(amount * durationMinutes / 60.0) as long
        // durationMinutes is always a multiple of 30
```

## Public / admin DTOs

`TreatmentPublicDto` and `TreatmentAdminDto` expose `pricing` **and** the existing root `priceMinorUnits` / `durationMinutes` mirrors (derived as in Persist). UI that cares about hourly **must** read `pricing.mode`.

## Booking logic

### Guest flow

`FIXED`: `service → date → time → contact → done` (today).

`HOURLY`: `service → duration → date → time → contact → done`.

Duration step: options from min to max inclusive, step 30. Live total next to the control. Changing duration clears date/slot and refetches availability. Back to another service clears duration.

If the lead window has zero slots for that length: calendar empty + copy that this length does not fit, try shorter.

### Availability API

`GET /api/v1/bookslot/public/availability?workspaceId&treatmentId&from&to&durationMinutes=`

- `durationMinutes` optional for FIXED (ignored; use catalog duration)
- **required** for HOURLY
- HOURLY: must be in `[min, max]`, multiple of 30 → else `400 duration_invalid`
- HOURLY missing → `400 duration_required`
- Slot loop unchanged: starts every **15** minutes; candidate end = start + **chosen duration**; skip if end after close, in the past, or overlaps occupied window

Date range rules unchanged (`to` not before `from`, span ≤ 45 days).

### Public create

`CreateReservationRequestDto.durationMinutes` (Integer, optional).

- FIXED: ignore; book catalog duration; snapshot total = amount
- HOURLY missing/0 → `400 duration_required`
- HOURLY invalid → `400 duration_invalid`
- HOURLY valid → `assertBookable(workspace, startsAt, chosenDuration)` (+ buffer if present); snapshot duration = chosen; snapshot total = quote; snapshot `hourlyRateMinorUnits` = amount

### Admin create

Existing `durationMinutes` on `CreateAdminReservationDto`:

- FIXED: omit/0 → catalog duration (today); explicit override still allowed in 15…720
- HOURLY omit/0 → `400 duration_required` (do not silently use min)
- HOURLY set → same validation as public; quote as above

Admin calendar already sends `durationMinutes` from from–to. For an hourly treatment the dialog defaults `to` = `from + minDuration`. If the owner then sets a length that is not a 30-minute step inside min–max, save fails with `duration_invalid` (no silent snap).

### Overlap / hours

Unchanged helpers, parameterized by **chosen** duration (plus buffer occupancy if that helper exists). A 3.5h booking ending at 13:45 blocks 10:15–13:45 for everyone.

## Surfaces

### Catalog (`SalonServices`, booking service list)

- Price: `formatMinorUnits(amount)` + per-hour suffix when HOURLY (`{price} / год`)
- Duration pill: `formatDurationRange(min, max)` when HOURLY; existing `formatDurationForLocale` when FIXED

### Booking sheet

New duration step only when `pricing.mode === "HOURLY"`. Contact / thanks lines include chosen duration and **quoted total**, not the raw rate.

Availability fetch passes `durationMinutes`. Reservation POST sends `durationMinutes`.

### Admin services

Segmented control Fixed | Hourly.

- FIXED: current price + duration hours/minutes
- HOURLY: price labeled per hour; min duration; max duration; minutes select **0 or 30**; hint that guests pick in 30-minute steps
- Switch Fixed → Hourly: amount kept; min = current duration snapped up to 30; max = max(min, 240) then at least min
- Switch Hourly → Fixed: amount kept as visit price; duration = min

List row: hourly shows rate with per-hour suffix and min–max range.

### Admin calendar / busy dialog

Default block length for hourly treatment = `minDurationMinutes`. Snapshot summary already uses duration + price; add hourly rate in the summary only if it fits the existing one-line format without clutter — prefer `3.5 год · 5 250 Kč` (sale line). Optional `hourlyRateMinorUnits` is for future/email, not required on the chip.

### Email / push

Existing templates print snapshot duration and price. After this work those values are the **quote**, so copy stays correct. No new email keys required in v1.

## Error codes

| Code | When |
|---|---|
| `pricing_invalid` | Admin save: bad mode, amount ≤ 0, missing FIXED duration, missing/inconsistent HOURLY min/max, not multiple of 30 |
| `duration_required` | HOURLY availability or create without duration |
| `duration_invalid` | Out of range, not multiple of 30, or outside 15…720 for FIXED admin override |
| existing | `slot_conflict`, `outside_opening_hours`, `starts_at_past`, `booking_beyond_lead_days` |

## i18n

Copy only from `ui-strings.ts` (guest) and `bookslotTranslations.ts` (admin). Every `APP_LOCALES` key is a real translation. Latin locales must not contain Cyrillic.

Guest keys (names locked): `stepPickDuration`, `durationHoursNeeded`, `perHourSuffix`, `changeDuration`, `noFreeSlotsForDuration`, `errDurationInvalid`.

Admin keys: `pricingModeFixed`, `pricingModeHourly`, `pricePerHour`, `minDuration`, `maxDuration`, `hourlyStepHint`.

`perHourSuffix` is the short unit after the formatted price (`/ h`, `/ год`, `/ Std`, …). UI concatenates `formatMinorUnits(...) + " " + perHourSuffix`.

## Testing

Server (JUnit next to the class):

- Resolve legacy treatment without `pricing` ⇒ FIXED
- Reject HOURLY min 45, max < min, amount 0
- Quote 150_000 × 210 min ⇒ 525_000; 99 × 90 min rounds to nearest
- Availability HOURLY 180 min omits starts that do not fit before close; 15-min grid still present
- Public create HOURLY without duration ⇒ `duration_required`; with 90 min snapshots total and `hourlyRateMinorUnits`
- FIXED create still ignores request duration

UI (vitest next to modules):

- `hourlyDurationOptions(60, 180)` ⇒ `[60, 90, 120, 150, 180]`
- `quoteHourlyMinorUnits` matches server rounding
- `formatDurationRange` for 60–360
- Display helpers: FIXED vs HOURLY price/duration strings
- `toOnboardingTreatments` emits `pricing.mode = FIXED`
- Booking availability URL includes `durationMinutes` for hourly
- Catalog locale integrity still passes

## Migration

No batch job. First admin save or seed upsert writes `pricing`. Readers always `resolve()`. Demo seed writes FIXED `pricing` (and mirrors).
