# Hourly duration step — one-tap advance

Date: 2026-12-20  
Repo: `bookslot_ui`  
Approved in session: compact single-column rows (approach A); click selects duration and advances; remove Next; overflow peek once.

## Problem

The guest duration step (`How long?`) only highlights a row. Confirming requires a `Next` button that sits under the list. Typical hourly ranges (1–6 hours, 30-minute steps) produce ~11 tall cards, so `Next` is off-screen. Guests already tap a service to continue; duration should match that.

## Goal

Tap a duration row → that length is the booking duration → the sheet goes to the date step. No footer/body `Next` on this step. Typical ranges fit without scrolling. If the list actually overflows, a one-shot peek plus a bottom fade show that the list scrolls.

Success: a guest on a phone-sized sheet with 1–6 hour options sees every row (or enough that `Next` is unnecessary), taps `2h`, and lands on the date step with availability fetched for 120 minutes.

## Out of scope

- Changing min/max/step, pricing, or availability API rules
- Two-column grid, chips, or a duration slider
- Auto-advance on the date/time/contact steps beyond what already exists
- Peek animation on service list or other booking steps
- New copy keys unless overflow needs an `aria` description (prefer existing list semantics)

## Decisions

| Topic | Decision |
|---|---|
| Confirm control | Remove the duration-step `Next` button entirely |
| Tap behavior | Same as service pick: set duration, clear date/slot if length changed, `setStep("date")` |
| Default highlight | None until the guest taps. Do **not** pre-select min duration on first entry |
| Re-entry | Coming back from date keeps the previous duration highlighted; tapping the same row still advances |
| Layout | Single column, compact rows (less padding than `.booking-service-pick`) |
| Chevron | Same chevron affordance as service rows |
| Availability | Do not call public availability with `durationMinutes` until a duration is chosen |
| Overflow | List fills remaining sheet body; if `scrollHeight > clientHeight`, show bottom fade + one peek per visit to the step |
| Motion | Peek skipped when `prefers-reduced-motion: reduce`; fade may remain |

## Interaction

### First visit

1. Guest picks an hourly service → duration step.
2. `durationMinutes` is `null`. No row `aria-pressed` / `is-selected`.
3. Availability polling for that treatment does not send `durationMinutes` (hourly without a length is not a valid slot query; skip the fetch until length is set).
4. Guest taps a row → `durationMinutes = minutes` → date/slot/slots cache cleared if the length changed → step `date` → fetch availability with that `durationMinutes`.

### Back / change duration

Back from date still uses `changeDuration` and returns to the duration step. The last chosen row stays selected. Changing to another length clears date/slot and advances to date again. Tapping the already-selected length also advances (no extra confirm).

### Keyboard / a11y

Rows remain `<button>`. After tap, focus moves with the step change (date step), same as service pick. Overflow peek is decorative (`aria-hidden` on the fade). Do not announce “scrollable” unless the list is actually overflowing; if overflowing, the list region is `tabindex="0"` with `overflow-y: auto` so keyboard users can scroll.

## Layout

Modifier class on duration rows, e.g. `booking-duration-pick`, on top of `booking-service-pick`:

- Padding ≈ `0.65rem 0.9rem` (service rows stay at `1rem 1.05rem`)
- Title + price stack unchanged
- Gap between rows slightly tighter (`space-y-1.5` or `0.4rem`)

The duration step root is a column: back link + heading stay put; the `<ul>` is `flex: 1; min-height: 0; overflow-y: auto`. Sheet body for this step uses the same `min-height: 0; overflow` pattern already used for time/contact (`:has(.booking-duration-step)`).

Target: 11 compact rows (60–360 minutes inclusive, step 30) fit in the existing booking sheet max height on a ~700px-tall phone viewport without scrolling. This is a layout target, not a runtime assertion.

## Overflow hint

Pure helper (unit-tested):

```ts
export function durationListOverflows(scrollHeight: number, clientHeight: number): boolean {
  return scrollHeight > clientHeight + 1;
}
```

When the duration list mounts or its option count changes:

- If `durationListOverflows` is false: no fade, no peek.
- If true: add a bottom fade overlay on the list. Once per entry to the duration step (reset when leaving the step), play `booking-duration-list-peek`: translate the list ~12px toward the overflow, spring back, ~700ms, `animation-timing-function` ease-out. Do not loop. User scroll cancels leftover animation (`animation: none` on `scroll` or `prefers-reduced-motion`).

Do not implement a custom scrollbar. Native overflow only.

## Data flow

`pickService` for hourly: `setDurationMinutes(null)` then `setStep("duration")` — stop defaulting to `hourlyMinMax().min`. Same when the sheet opens on an hourly `initialTreatmentId`: start on duration with `durationMinutes = null`.

`pickDuration(minutes)`:

1. If `minutes !== durationMinutes`, clear date, slot, `slotsByDate`, set slots loading.
2. `setDurationMinutes(minutes)`.
3. `setError(null)`.
4. `setStep("date")`.

`refreshSlots` / the interval effect: skip the request when `shouldFetchHourlyAvailability` is false.

```ts
shouldFetchHourlyAvailability(isHourly: boolean, durationMinutes: number | null): boolean
// fixed → true; hourly + null → false; hourly + minutes → true

afterDurationPick(pickedMinutes: number, previousMinutes: number | null): {
  durationMinutes: number;
  nextStep: "date";
  clearSlots: boolean; // true when pickedMinutes !== previousMinutes
}
```

Reservation submit and snapshot rules unchanged: still require chosen `durationMinutes` for HOURLY.

## Testing

- Unit: `durationListOverflows` true/false / 1px slack.
- Unit: `shouldFetchHourlyAvailability(isHourly, durationMinutes)` is false when hourly and duration is null; true when hourly and duration is set; true for fixed regardless of duration.
- Unit or component: duration-step tap advances to date; first visit has no selected row. Extract a tiny `afterDurationPick` helper if `BookingSheet` is not mounted in tests.
- Do not screenshot-test the peek.

## Files

- `components/salon/booking/BookingSheet.tsx` — step UI + `pickDuration` / `pickService` / fetch guard
- `app/salon/salon.css` — compact duration pick, list overflow, peek, fade, `:has(.booking-duration-step)`
- `lib/bookslot/durationListOverflow.ts` (+ test) — `durationListOverflows`
- `lib/bookslot/hourlyBookingFlow.ts` (+ test) — `shouldFetchHourlyAvailability`; `afterDurationPick` (next step `date`, whether to clear slots)

No server changes.
