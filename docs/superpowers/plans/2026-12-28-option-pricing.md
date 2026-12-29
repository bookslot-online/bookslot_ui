# Option pricing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Subagents MUST use superpowers:test-driven-development (failing test first).

**Goal:** Owners can mark a treatment as option-priced (one question, 2–8 variants with label/price/duration); guests pick an option immediately after the service; catalog shows min–max; snapshot stores the chosen option, total, and minutes.

**Architecture:** Third `BookslotPricingMode.OPTIONS` on nested `pricing`. Variants live in `pricing.options`. Availability reuses `durationMinutes` after the pick. Public/admin create require `optionId`; server copies price and duration from that option. Root `priceMinorUnits` / `durationMinutes` remain min-option mirrors.

**Tech Stack:** Spring Boot + Mongo (`bookslot_server`); Next.js App Router + vitest (`bookslot_ui`). Maven: `/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn`. UI tests: `npx vitest run`.

**Spec:** `docs/superpowers/specs/2026-12-28-option-pricing-design.md`

## Global Constraints

- Two repos: `/Users/s4mdeveloper/git/bookslot_ui` and `/Users/s4mdeveloper/git/bookslot_server`.
- Branch: `feat/option-pricing` in both repos.
- Modes `FIXED` | `HOURLY` | `OPTIONS` are mutually exclusive. Missing `pricing` ⇒ `FIXED` from root fields.
- OPTIONS: 2–8 options; prompt required in source locale (max 200); label max 80; price > 0; duration 15…720 (not the hourly 30-step).
- Guest flow: `service → option → date → time → [questions] → contact → done`.
- Catalog: min–max price and duration; no “from”; no per-hour suffix.
- Public/admin OPTIONS create without `optionId` → `400 option_required`; unknown id → `400 option_unknown`.
- OPTIONS availability requires `durationMinutes` matching some option; else `duration_required` / `duration_invalid`.
- Ignore client `durationMinutes` and price on OPTIONS create; use the option.
- Copy only from `ui-strings.ts` and `bookslotTranslations.ts`. Locales: `uk`, `ru`, `en`, `de`, `fr`, `es`, `pt-BR`, `cs`, `pl`. Latin locales must not contain Cyrillic.
- TDD: failing test first. Never `git add -A`. Do not stage unrelated dirty files.
- Onboarding stays FIXED.

---

## File map

### Server

| File | Role |
|---|---|
| `model/bookslot/BookslotPricingMode.java` | Add `OPTIONS` |
| `model/bookslot/TreatmentPriceOption.java` | Embedded option |
| `model/bookslot/BookslotTreatmentPricing.java` | Validate/quote/mirrors/requireOption |
| `ReservationTreatmentSnapshot.java` + public DTO | `optionId`, `optionLabelByLocale` |
| `CreateReservationRequestDto.java`, `CreateAdminReservationDto.java` | `optionId` |
| `BookslotReservationService.java` | Resolve option on public/admin create |
| `BookslotAvailabilityService.java` | OPTIONS duration via `bookedDuration` |
| `TreatmentAdminDto.java` | OPTIONS duration mirror |
| `OwnerCopyTranslationService.java` | `pricingPrompt`, `pricingOption.{id}` |
| `BookslotNewBookingNotifier.java` | Append option label to service |
| tests next to classes | |

### UI

| File | Role |
|---|---|
| `lib/bookslot/treatmentPricing.ts` | OPTIONS types, ranges, helpers |
| `lib/bookslot/treatmentDisplay.ts` | Catalog min–max labels |
| `lib/bookslot/optionBookingFlow.ts` | After-pick + availability gate |
| `lib/bookslot/types.ts`, `treatmentsAdminApi.ts`, `reservationsApi.ts`, `adminApi.ts` | `optionId` + snapshot labels |
| `lib/bookslot/mapReservationError.ts` | `option_*` |
| `lib/i18n/ui-strings.ts`, `bookslotTranslations.ts` | Copy |
| `components/salon/booking/BookingSheet.tsx` | Option step |
| `components/salon/SalonServices.tsx` | Range pills via display helpers |
| `app/admin/services/page.tsx` | Mode + option rows + translations |
| `components/admin/BusyBlockDialog.tsx`, `AdminCalendar.tsx` | Pick option; send `optionId` |
| `components/admin/CalendarEventDialog.tsx` | Show option label |
| tests next to modules | |

---

### Task 1: Pricing domain (server)

**Repo:** `bookslot_server`

**Files:**
- Modify: `BookslotPricingMode.java`
- Create: `TreatmentPriceOption.java`
- Modify: `BookslotTreatmentPricing.java`
- Modify: `BookslotTreatmentPricingTest.java`
- Modify: `TreatmentAdminDto.java` (`fromEntity` duration for OPTIONS = min option duration)

**Interfaces:**
- `TreatmentPriceOption`: `id`, `labelByLocale`, `priceMinorUnits`, `durationMinutes`
- `BookslotTreatmentPricing`: `promptByLocale`, `options`; `MIN_OPTIONS=2`, `MAX_OPTIONS=8`, `MAX_PROMPT_CHARS=200`, `MAX_LABEL_CHARS=80`, `MIN_FIXED_MINUTES=15`
- `isOptions(pricing)`, `requireOption(pricing, optionId)`, `optionDurationOk(pricing, minutes)`
- `bookedDuration`: OPTIONS missing minutes → `duration_required`; no matching option minutes → `duration_invalid`
- `quoteMinorUnits`: OPTIONS returns `amountMinorUnits` (min mirror) — **create path must not use this for the sale**; sale uses `requireOption().price`
- `applyMirrors`: OPTIONS amount = min price, duration = min duration; clear HOURLY min/max; clear OPTIONS fields when not OPTIONS

- [ ] **Step 1–4:** Add failing tests (1 option invalid; 2 options valid + mirrors; bookedDuration match/mismatch; requireOption missing/unknown), implement, pass, commit `feat: add OPTIONS pricing domain`

---

### Task 2: Reservation + availability (server)

**Files:**
- `CreateReservationRequestDto.java`, `CreateAdminReservationDto.java`: `optionId`
- `ReservationTreatmentSnapshot.java` + `ReservationTreatmentSnapshotPublicDto.java`
- `BookslotReservationService.java`: OPTIONS create via `requireOption`; snapshot option fields; ignore request duration
- `BookslotReservationServiceTest.java`
- Availability already uses `bookedDuration` — add OPTIONS cases if a dedicated test exists, else `BookslotAvailabilityServiceTest`

- [ ] Public OPTIONS create without optionId → `option_required`; unknown → `option_unknown`; valid snapshots price/minutes/labels
- [ ] FIXED/HOURLY ignore optionId
- [ ] Availability OPTIONS 120 matching option ok; 135 → `duration_invalid`
- [ ] Commit `feat: quote OPTIONS reservations from optionId`

---

### Task 3: Owner copy + email (server)

**Files:** `OwnerCopyTranslationService.java` (+ test); `BookslotNewBookingNotifier.java` (+ test)

- Jobs: `pricingPrompt`, `pricingOption.{id}` (same pipeline as booking questions)
- Email service line: `title` + ` · ` + localized option label when present
- Commit `feat: translate option labels and show them on new-booking email`

---

### Task 4: UI pricing helpers

**Repo:** `bookslot_ui`

**Files:** `treatmentPricing.ts` + test; `treatmentDisplay.ts` + test; `optionBookingFlow.ts` + test; `types.ts`

- `TreatmentPricingMode` includes `OPTIONS`
- `TreatmentPriceOption` type
- `isOptionPricing`, `optionPriceRange`, `optionDurationRange`, `findOption`
- `catalogPriceLabel` / `catalogDurationLabel` use ranges
- `shouldFetchChosenDurationAvailability(needsDuration, minutes)`
- `afterOptionPick(option, previous)`: clearSlots iff duration changed
- `pricingFromAdminForm` accepts OPTIONS payload
- Commit `feat: add OPTIONS catalog and booking helpers`

---

### Task 5: Guest booking + i18n

**Files:** `ui-strings.ts` + test; `mapReservationError.ts`; `reservationsApi.ts` + test; `BookingSheet.tsx`; `hourlyBookingFlow` usage

Keys: `stepPickOption`, `changeOption`, `errOptionRequired`

- Initial/pick service → `option` step when OPTIONS
- Availability fetch waits for chosen duration (hourly **or** options)
- POST `optionId` (and durationMinutes of the option for availability only on GET)
- Progress dots include option step
- Commit `feat: ask one priced option before the date step`

---

### Task 6: Admin services form

**Files:** `bookslotTranslations.ts` + test; `app/admin/services/page.tsx`

Keys: `pricingModeOptions`, `pricingOptionPrompt`, `pricingOptionPromptHint`, `addPricingOption`, `removePricingOption`, `pricingOptionLabel`

- Third mode button; hide single price/duration when OPTIONS
- Rows: label, price, hours+minutes; 2–8
- Translation fields `pricingPrompt` and `pricingOption.{id}`
- List row uses catalog range helpers
- Commit `feat: let owners edit option-priced services`

---

### Task 7: Admin calendar + event dialog

**Files:** `BusyBlockDialog.tsx`, `AdminCalendar.tsx`, `adminApi.ts`, `CalendarEventDialog.tsx`, `calendarEventSummary.ts` if needed

- Option dropdown; `to` = from + option duration; payload `optionId`
- Event dialog shows option label (owner locale) under service
- Commit `feat: book OPTIONS visits from the admin calendar`

---

## Spec coverage

- Third mode, 2–8 options, prompt, per-option price+duration
- Catalog min–max, no “from”
- Guest option step before date; text questions later
- Server optionId; snapshot labels; availability by duration
- Admin form + calendar; translations; email appends label
- Out of scope left out: matrix, hourly combo, onboarding OPTIONS, CSV column
