# Option pricing (price + duration by guest answer) — design

Date: 2026-12-28  
Repos: `bookslot_ui`, `bookslot_server`  
Approved in session: third pricing mode `OPTIONS`; one owner-defined question; 2–8 variants each with label, price, and duration; catalog shows min–max; guest answers immediately after picking the service; existing free-text booking questions stay later in the flow; top-stylist vs stylist is out of v1 (separate services).

## Problem

Hair and similar catalogs sell **one named procedure** at several prices (hair length, cut type). Bookslot only has `FIXED` (one price, one duration) and `HOURLY` (guest picks length at a rate). Owners either explode the catalog into many services or show a lying single price. Free-text booking questions cannot change the quote or the slot length.

## Goal

The owner can mark a service as **option-priced**. The guest sees a range in the catalog, answers **one multiple-choice question** right after choosing the service, then books at that option’s price and duration. Calendar, email, and snapshot show the chosen option, total, and minutes.

Success: “Tónování” with four lengths (2 800–4 400 Kč, 90–180 min) is one catalog card; after “3 délka” the guest sees 3 000 Kč and 120 min; availability and occupancy use 120 min; the event shows “3 délka”.

## Out of scope

- Second axis (top stylist / stylist) or a price matrix
- “From X” wording in the catalog
- Combining `OPTIONS` with `HOURLY` on one service
- Free-form guest price / “price on consultation”
- Option-priced services in onboarding (v1 stays `FIXED`)
- Changing existing booking-question type to multiple choice
- Guest pay-online for the quote
- New Mongo collections
- Per-option photos, buffers, or currencies

## Decisions

| Topic | Decision |
|---|---|
| Approach | Third `pricing.mode`: `FIXED` \| `HOURLY` \| `OPTIONS` |
| Question | Exactly one prompt on `pricing` (`promptByLocale`). Not a `bookingQuestions` row |
| Variants | 2–8 options; each always has label, `priceMinorUnits`, `durationMinutes` (no shared default duration) |
| Duration rules | Same as `FIXED`: 15…720 minutes, **not** the hourly 30-minute step |
| When guest answers | After service, **before** date (same slot as hourly duration) |
| Catalog price | Min–max of option prices; single amount if all equal. No “from” |
| Catalog duration | Min–max of option minutes; single duration if all equal |
| Quote | Selected option’s `priceMinorUnits` (not rate × time) |
| Availability | After option pick, same `durationMinutes` query as hourly |
| Create | Public/admin **require** `optionId`; server copies price and duration from that option; ignore client price |
| Snapshot | `pricingMode=OPTIONS`, sale price, booked minutes, `optionId`, `optionLabelByLocale` |
| Text questions | Unchanged; still after time, before contact |
| Buffer | Unchanged; occupancy = option duration + buffer |
| Root mirrors | `priceMinorUnits` = **min** option price; `durationMinutes` = **min** option duration |
| Onboarding | `FIXED` only |
| Currency | Stays on treatment root |

## Data model

### `BookslotTreatmentPricing` (still embedded)

```text
mode: "FIXED" | "HOURLY" | "OPTIONS"
amountMinorUnits: long            // FIXED visit / HOURLY rate / OPTIONS = min option price (mirror)
durationMinutes: Integer          // FIXED only
minDurationMinutes / maxDurationMinutes  // HOURLY only
promptByLocale: Map<String,String>       // OPTIONS only; required in source locale
options: List<TreatmentPriceOption>      // OPTIONS only
```

### `TreatmentPriceOption` (embedded in `pricing`)

```text
id: String                        // stable; guest sends this; same id style as booking questions
labelByLocale: Map<String,String> // required in source locale; trim; max 80 chars
priceMinorUnits: long             // > 0
durationMinutes: int              // 15…720
```

Constants (code, not DB):

- `MIN_OPTIONS = 2`
- `MAX_OPTIONS = 8`
- `MAX_PROMPT_CHARS = 200`
- `MAX_LABEL_CHARS = 80`
- `MIN_FIXED_MINUTES = 15`
- `MAX_BOOKABLE_MINUTES = 720`

Invalid OPTIONS save → `400 pricing_invalid` (missing prompt, <2 or >8 options, blank label, duplicate id, price ≤ 0, duration out of range).

Missing `pricing` on old docs still resolves to `FIXED` from root fields.

### Persist (write path)

Always write `pricing`. Root mirrors:

| Mode | Root `priceMinorUnits` | Root `durationMinutes` |
|---|---|---|
| FIXED | amount | duration |
| HOURLY | rate | minDuration |
| OPTIONS | min option price | min option duration |

Clear HOURLY-only fields on OPTIONS save and OPTIONS-only fields on FIXED/HOURLY save so documents stay unambiguous.

### `ReservationTreatmentSnapshot`

Keep sale `priceMinorUnits` and `durationMinutes`. Add:

- `optionId` (null unless OPTIONS)
- `optionLabelByLocale` (empty unless OPTIONS)

`hourlyRateMinorUnits` stays `0` for OPTIONS. Do **not** embed the full options list; the booking is already resolved.

## Quote and booked duration

```text
FIXED:   duration = catalog duration; total = amount
HOURLY:  duration = request.durationMinutes (validated); total = round(rate * minutes / 60)
OPTIONS: option = find by request.optionId
         missing → option_required
         unknown → option_unknown
         duration = option.durationMinutes
         total = option.priceMinorUnits
         ignore request.durationMinutes and any client price
```

Admin create uses the same `optionId` rule. Do not infer an option from a from–to duration span (two options can share minutes and differ in price).

## Guest booking flow

```text
FIXED:   service → date → time → [questions] → contact → done
HOURLY:  service → duration → date → time → [questions] → contact → done
OPTIONS: service → option → date → time → [questions] → contact → done
```

`[questions]` only if `bookingQuestions` is non-empty.

Option step:

- Title from `pricing.promptByLocale` via `pickLocalized` (fallback: generic `stepPickOption`)
- One control per option: label, formatted price, duration
- Continue is the tap itself (same one-tap pattern as hourly duration)
- Changing option: if duration **differs**, clear date/slot and refetch (same as `afterDurationPick`); if only price differs, keep date/slot
- Back to another service clears the option
- Progress dots include the option step only for OPTIONS

Contact / thanks lines: chosen option label + quoted total + duration (not the catalog range).

## Availability API

Existing `durationMinutes` query param:

- OPTIONS **requires** it (after the guest picked an option)
- Must equal **some** option’s `durationMinutes` on that treatment → else `400 duration_invalid`
- Missing → `400 duration_required`
- Slot generation unchanged: 15-minute starts; end = start + chosen duration; buffer occupancy as today

Do **not** add `optionId` to availability. Duration is enough to generate slots; price is not involved.

## Public / admin create

`CreateReservationRequestDto.optionId` (String, optional).

- Non-OPTIONS: ignore `optionId`
- OPTIONS missing/blank → `400 option_required`
- OPTIONS unknown id → `400 option_unknown`
- Then `assertBookable` with option duration (+ buffer occupancy)

Admin calendar: for OPTIONS treatments the owner must pick an option (dropdown). Default `to` = `from +` that option’s minutes. Changing the option updates `to` and the displayed price.

## Surfaces

### Catalog (`SalonServices`, booking service list)

- Price pill: `formatMinorUnits(min)–formatMinorUnits(max)` when min ≠ max; else a single amount
- Duration pill: existing `formatDurationRange(min, max)` when min ≠ max
- No per-hour suffix

### Admin services

Segmented control: Fixed | Hourly | Options.

OPTIONS form:

- Prompt field (source locale; translations via existing copy editor, field id `pricingPrompt`)
- Rows: label, price, duration hours+minutes; add/remove; max 8
- Option translation field ids: `pricingOption.{id}`
- Switch into OPTIONS: seed two empty rows; do not invent prices from FIXED amount
- Switch out of OPTIONS: keep min price as FIXED amount and min duration as FIXED duration

List row: price range + duration range (same helpers as catalog).

### Calendar / email / push

Event dialog: after service title, show option label in owner locale when `optionId` is set. Sale line stays `duration · price`.

Email: option label in recipient locale, then duration and price (existing keys plus one new line/key). Push body unchanged (too short).

Statistics CSV: existing price/duration columns are already the snapshot sale line. No new CSV column in v1.

## Error codes

| Code | When |
|---|---|
| `pricing_invalid` | Admin save: bad OPTIONS prompt/options/prices/durations; also existing FIXED/HOURLY cases |
| `option_required` | OPTIONS create without `optionId` |
| `option_unknown` | `optionId` not on that treatment |
| `duration_required` | OPTIONS (or HOURLY) availability without `durationMinutes` |
| `duration_invalid` | OPTIONS availability minutes that match no option |

## i18n

Guest (`ui-strings.ts`): `stepPickOption`, `changeOption`. Prompt and option labels come from owner copy, not these keys.

Admin (`bookslotTranslations.ts`): `pricingModeOptions`, option-row labels (price, duration, add/remove option), prompt label/hint.

Every `APP_LOCALES` key is a real translation. Latin locales must not contain Cyrillic.

Owner copy translation jobs: prompt + each option label, same pipeline as booking-question prompts. Guest answers (the selected option id) are not translated; labels are.

## Testing

Server (JUnit next to the class):

- OPTIONS save with 1 option or duration 10 → `pricing_invalid`
- OPTIONS save with 2 valid options writes min mirrors
- Quote/create with `optionId` snapshots that option’s price and minutes
- Create without `optionId` → `option_required`; unknown id → `option_unknown`
- Availability OPTIONS 120 min when an option is 120; 135 with no matching option → `duration_invalid`
- FIXED/HOURLY still ignore `optionId`

UI (vitest next to modules):

- Catalog price/duration range helpers (equal vs spread)
- Booking step: OPTIONS opens on option step; hourly still duration; fixed still date
- Changing option with different duration clears slots; same duration keeps date
- Reservation POST includes `optionId` and `durationMinutes` of the chosen option
- Catalog locale integrity still passes

## Migration

No batch job. Readers `resolve()` as today. Seed stays FIXED. First OPTIONS save writes the new fields.

## Implementation note

Work on a **feature branch** (both repos). Do not land on `main` until the implementation plan is executed and verified.
