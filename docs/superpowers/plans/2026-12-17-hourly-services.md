# Hourly-rate services Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Subagents MUST use superpowers:test-driven-development (failing test first).

**Goal:** Owners can mark a treatment as hourly (rate + min/max duration); guests pick length in 30-minute steps before choosing a date, then book a block that fits opening hours; snapshot stores the quoted total.

**Architecture:** Nested `BookslotTreatmentPricing` on the existing treatment document (`FIXED` | `HOURLY`). Availability and public create take `durationMinutes` for hourly services. Quote is `round(rate × minutes / 60)`. Reservation snapshot is a sale line (actual duration + total + hourly rate). Root `priceMinorUnits` / `durationMinutes` remain mirrors only.

**Tech Stack:** Spring Boot + Mongo (`bookslot_server`); Next.js App Router + vitest (`bookslot_ui`). Maven: `/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn`. UI tests: `npx vitest run`.

**Spec:** `docs/superpowers/specs/2026-12-17-hourly-services-design.md`

## Global Constraints

- Two repos: `/Users/s4mdeveloper/git/bookslot_ui` and `/Users/s4mdeveloper/git/bookslot_server`. Server tasks commit in the server repo; UI tasks commit in the UI repo.
- Nested `pricing` is the source of truth. Missing `pricing` on old docs ⇒ `FIXED` from root `priceMinorUnits` + `durationMinutes`.
- Hourly duration step is **30** minutes (constant, not stored). Start grid stays **15** minutes.
- Hourly min **30**, max **720**. New hourly form defaults min **60**, max **240**.
- Opening hours check **chosen duration only**. Do not add `bufferMinutes`. If `getBufferMinutes()` / `BookslotSlotOccupancy` already exist, occupied window = duration + buffer; hours still duration-only.
- Catalog price for hourly is rate + per-hour suffix, not “from”.
- Guest hourly flow: `service → duration → date → time → contact → done`. FIXED flow unchanged.
- Public/admin HOURLY create without duration → `400 duration_required`. Invalid length → `400 duration_invalid`. Bad admin pricing → `400 pricing_invalid`.
- Quote: `Math.round(amountMinorUnits * durationMinutes / 60.0)` as `long`.
- Currency stays on the treatment root, not inside `pricing`.
- Onboarding stays FIXED; payload must include `pricing`.
- Copy only from `ui-strings.ts` and `bookslotTranslations.ts`. Locales: `uk`, `ru`, `en`, `de`, `fr`, `es`, `pt-BR`, `cs`, `pl`. Latin locales must not contain Cyrillic.
- TDD: failing test first. Commit only files listed in the task. Never `git add -A`. Do not stage unrelated dirty files.
- Work on branch `feat/hourly-services` in **both** repos.

---

## File map

### Server

| File | Role |
|---|---|
| `model/bookslot/BookslotPricingMode.java` | `FIXED`, `HOURLY` |
| `model/bookslot/BookslotTreatmentPricing.java` | Embed + resolve/validate/quote/mirrors |
| `model/bookslot/BookslotTreatment.java` | `pricing` field |
| `dto/bookslot/TreatmentAdminDto.java`, `TreatmentPublicDto.java` | `pricing` + mirrors |
| `BookslotAdminTreatmentService.java` | Validate pricing on create/replace |
| `BookslotAvailabilityService.java`, public controller | `durationMinutes` query |
| `CreateReservationRequestDto.java` | Optional `durationMinutes` |
| `BookslotReservationService.java` | Book chosen duration, quote snapshot |
| `ReservationTreatmentSnapshot.java` + public DTO | `pricingMode`, `hourlyRateMinorUnits` |
| `BookslotSeedRunner.java` | Write FIXED `pricing` |
| tests next to the classes | |

### UI

| File | Role |
|---|---|
| `lib/bookslot/treatmentPricing.ts` | Resolve, options, quote, formatters |
| `lib/bookslot/types.ts`, `treatmentsAdminApi.ts` | `pricing` |
| `lib/bookslot/availabilityApi.ts`, `reservationsApi.ts` | Pass duration |
| `lib/bookslot/onboardingTreatments.ts` | Emit FIXED `pricing` |
| `lib/bookslot/mapReservationError.ts` | `duration_*` |
| `lib/i18n/ui-strings.ts`, `bookslotTranslations.ts` | Copy |
| `app/admin/services/page.tsx` | Mode + min/max |
| `components/salon/SalonServices.tsx`, `BookingSheet.tsx` | Catalog + duration step |
| `components/admin/BusyBlockDialog.tsx` | Default hourly length = min |
| tests next to modules | |

---

### Task 1: Pricing domain (server)

**Repo:** `bookslot_server`

**Files:**
- Create: `src/main/java/com/panasiuk/pidkati/model/bookslot/BookslotPricingMode.java`
- Create: `src/main/java/com/panasiuk/pidkati/model/bookslot/BookslotTreatmentPricing.java`
- Create: `src/test/java/com/panasiuk/pidkati/model/bookslot/BookslotTreatmentPricingTest.java`

**Interfaces:**
- Consumes: `BookslotTreatment` root `priceMinorUnits`, `durationMinutes`, optional `pricing`
- Produces: `BookslotPricingMode.{FIXED,HOURLY}`; `BookslotTreatmentPricing` with `mode`, `amountMinorUnits`, `durationMinutes`, `minDurationMinutes`, `maxDurationMinutes`; static `STEP_MINUTES=30`, `MIN_HOURLY_MINUTES=30`, `MAX_BOOKABLE_MINUTES=720`, `DEFAULT_HOURLY_MIN_MINUTES=60`, `DEFAULT_HOURLY_MAX_MINUTES=240`; `resolve`, `validate`, `isHourly`, `bookedDuration`, `quoteMinorUnits`, `applyMirrors`

- [ ] **Step 1: Write the failing test**

`src/test/java/com/panasiuk/pidkati/model/bookslot/BookslotTreatmentPricingTest.java`:

```java
package com.panasiuk.pidkati.model.bookslot;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class BookslotTreatmentPricingTest {

    @Test
    void resolve_legacyRootFieldsAreFixed() {
        BookslotTreatment t = new BookslotTreatment()
                .setPriceMinorUnits(65000)
                .setDurationMinutes(60);
        BookslotTreatmentPricing p = BookslotTreatmentPricing.resolve(t);
        assertEquals(BookslotPricingMode.FIXED, p.getMode());
        assertEquals(65000L, p.getAmountMinorUnits());
        assertEquals(60, p.getDurationMinutes());
        assertFalse(BookslotTreatmentPricing.isHourly(p));
    }

    @Test
    void resolve_prefersNestedPricing() {
        BookslotTreatment t = new BookslotTreatment()
                .setPriceMinorUnits(1)
                .setDurationMinutes(15)
                .setPricing(new BookslotTreatmentPricing()
                        .setMode(BookslotPricingMode.HOURLY)
                        .setAmountMinorUnits(150000)
                        .setMinDurationMinutes(60)
                        .setMaxDurationMinutes(360));
        BookslotTreatmentPricing p = BookslotTreatmentPricing.resolve(t);
        assertEquals(BookslotPricingMode.HOURLY, p.getMode());
        assertEquals(150000L, p.getAmountMinorUnits());
        assertEquals(60, p.getMinDurationMinutes());
        assertTrue(BookslotTreatmentPricing.isHourly(p));
    }

    @Test
    void validate_rejectsHourlyNotMultipleOf30() {
        BookslotTreatmentPricing p = new BookslotTreatmentPricing()
                .setMode(BookslotPricingMode.HOURLY)
                .setAmountMinorUnits(100)
                .setMinDurationMinutes(45)
                .setMaxDurationMinutes(120);
        assertThrows(IllegalArgumentException.class, () -> BookslotTreatmentPricing.validate(p));
    }

    @Test
    void validate_rejectsMaxBelowMin() {
        BookslotTreatmentPricing p = new BookslotTreatmentPricing()
                .setMode(BookslotPricingMode.HOURLY)
                .setAmountMinorUnits(100)
                .setMinDurationMinutes(120)
                .setMaxDurationMinutes(60);
        assertThrows(IllegalArgumentException.class, () -> BookslotTreatmentPricing.validate(p));
    }

    @Test
    void validate_rejectsNonPositiveAmount() {
        BookslotTreatmentPricing p = new BookslotTreatmentPricing()
                .setMode(BookslotPricingMode.FIXED)
                .setAmountMinorUnits(0)
                .setDurationMinutes(45);
        assertThrows(IllegalArgumentException.class, () -> BookslotTreatmentPricing.validate(p));
    }

    @Test
    void bookedDuration_hourlyRequiresRequestedInRange() {
        BookslotTreatmentPricing p = new BookslotTreatmentPricing()
                .setMode(BookslotPricingMode.HOURLY)
                .setAmountMinorUnits(150000)
                .setMinDurationMinutes(60)
                .setMaxDurationMinutes(240);
        assertEquals(90, BookslotTreatmentPricing.bookedDuration(p, 90));
        assertThrows(IllegalArgumentException.class, () -> BookslotTreatmentPricing.bookedDuration(p, null));
        assertThrows(IllegalArgumentException.class, () -> BookslotTreatmentPricing.bookedDuration(p, 45));
        assertThrows(IllegalArgumentException.class, () -> BookslotTreatmentPricing.bookedDuration(p, 300));
    }

    @Test
    void bookedDuration_fixedIgnoresRequested() {
        BookslotTreatmentPricing p = new BookslotTreatmentPricing()
                .setMode(BookslotPricingMode.FIXED)
                .setAmountMinorUnits(45000)
                .setDurationMinutes(45);
        assertEquals(45, BookslotTreatmentPricing.bookedDuration(p, 90));
        assertEquals(45, BookslotTreatmentPricing.bookedDuration(p, null));
    }

    @Test
    void quote_hourlyRoundsNearest() {
        BookslotTreatmentPricing p = new BookslotTreatmentPricing()
                .setMode(BookslotPricingMode.HOURLY)
                .setAmountMinorUnits(150000)
                .setMinDurationMinutes(60)
                .setMaxDurationMinutes(360);
        assertEquals(525000L, BookslotTreatmentPricing.quoteMinorUnits(p, 210));
        BookslotTreatmentPricing odd = new BookslotTreatmentPricing()
                .setMode(BookslotPricingMode.HOURLY)
                .setAmountMinorUnits(99)
                .setMinDurationMinutes(30)
                .setMaxDurationMinutes(120);
        assertEquals(149L, BookslotTreatmentPricing.quoteMinorUnits(odd, 90));
    }

    @Test
    void quote_fixedIsAmount() {
        BookslotTreatmentPricing p = new BookslotTreatmentPricing()
                .setMode(BookslotPricingMode.FIXED)
                .setAmountMinorUnits(45000)
                .setDurationMinutes(45);
        assertEquals(45000L, BookslotTreatmentPricing.quoteMinorUnits(p, 45));
    }

    @Test
    void applyMirrors_hourlyWritesRateAndMin() {
        BookslotTreatment t = new BookslotTreatment();
        BookslotTreatmentPricing p = new BookslotTreatmentPricing()
                .setMode(BookslotPricingMode.HOURLY)
                .setAmountMinorUnits(150000)
                .setMinDurationMinutes(60)
                .setMaxDurationMinutes(240);
        BookslotTreatmentPricing.applyMirrors(t, p);
        assertEquals(150000L, t.getPriceMinorUnits());
        assertEquals(60, t.getDurationMinutes());
        assertEquals(p, t.getPricing());
    }
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/s4mdeveloper/git/bookslot_server && "/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn" -o -Dtest=BookslotTreatmentPricingTest test`

Expected: FAIL — `BookslotTreatmentPricing` / `BookslotPricingMode` not found.

- [ ] **Step 3: Write minimal implementation**

`BookslotPricingMode.java`:

```java
package com.panasiuk.pidkati.model.bookslot;

public enum BookslotPricingMode {
    FIXED,
    HOURLY
}
```

`BookslotTreatmentPricing.java`:

```java
package com.panasiuk.pidkati.model.bookslot;

import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.Setter;
import lombok.experimental.Accessors;

@Getter
@Setter
@EqualsAndHashCode
@Accessors(chain = true)
public class BookslotTreatmentPricing {

    public static final int STEP_MINUTES = 30;
    public static final int MIN_HOURLY_MINUTES = 30;
    public static final int MAX_BOOKABLE_MINUTES = 12 * 60;
    public static final int DEFAULT_HOURLY_MIN_MINUTES = 60;
    public static final int DEFAULT_HOURLY_MAX_MINUTES = 240;

    private BookslotPricingMode mode;
    private long amountMinorUnits;
    private Integer durationMinutes;
    private Integer minDurationMinutes;
    private Integer maxDurationMinutes;

    public static BookslotTreatmentPricing resolve(BookslotTreatment treatment) {
        if (treatment == null) {
            throw new IllegalArgumentException("pricing_invalid");
        }
        BookslotTreatmentPricing nested = treatment.getPricing();
        if (nested != null && nested.getMode() != null) {
            return nested;
        }
        return new BookslotTreatmentPricing()
                .setMode(BookslotPricingMode.FIXED)
                .setAmountMinorUnits(treatment.getPriceMinorUnits())
                .setDurationMinutes(treatment.getDurationMinutes());
    }

    public static boolean isHourly(BookslotTreatmentPricing pricing) {
        return pricing != null && pricing.getMode() == BookslotPricingMode.HOURLY;
    }

    public static void validate(BookslotTreatmentPricing pricing) {
        if (pricing == null || pricing.getMode() == null || pricing.getAmountMinorUnits() <= 0) {
            throw new IllegalArgumentException("pricing_invalid");
        }
        if (pricing.getMode() == BookslotPricingMode.FIXED) {
            int duration = pricing.getDurationMinutes() == null ? 0 : pricing.getDurationMinutes();
            if (duration < 15 || duration > MAX_BOOKABLE_MINUTES) {
                throw new IllegalArgumentException("pricing_invalid");
            }
            return;
        }
        if (pricing.getMode() != BookslotPricingMode.HOURLY) {
            throw new IllegalArgumentException("pricing_invalid");
        }
        int min = pricing.getMinDurationMinutes() == null ? 0 : pricing.getMinDurationMinutes();
        int max = pricing.getMaxDurationMinutes() == null ? 0 : pricing.getMaxDurationMinutes();
        if (!hourlyDurationOk(min) || !hourlyDurationOk(max) || max < min) {
            throw new IllegalArgumentException("pricing_invalid");
        }
    }

    public static int bookedDuration(BookslotTreatmentPricing pricing, Integer requested) {
        validate(pricing);
        if (!isHourly(pricing)) {
            return pricing.getDurationMinutes();
        }
        if (requested == null || requested <= 0) {
            throw new IllegalArgumentException("duration_required");
        }
        if (!hourlyDurationOk(requested)
                || requested < pricing.getMinDurationMinutes()
                || requested > pricing.getMaxDurationMinutes()) {
            throw new IllegalArgumentException("duration_invalid");
        }
        return requested;
    }

    public static long quoteMinorUnits(BookslotTreatmentPricing pricing, int bookedDurationMinutes) {
        validate(pricing);
        if (!isHourly(pricing)) {
            return pricing.getAmountMinorUnits();
        }
        return Math.round(pricing.getAmountMinorUnits() * bookedDurationMinutes / 60.0);
    }

    public static void applyMirrors(BookslotTreatment treatment, BookslotTreatmentPricing pricing) {
        validate(pricing);
        treatment.setPricing(pricing);
        treatment.setPriceMinorUnits(pricing.getAmountMinorUnits());
        if (isHourly(pricing)) {
            treatment.setDurationMinutes(pricing.getMinDurationMinutes());
        } else {
            treatment.setDurationMinutes(pricing.getDurationMinutes());
        }
    }

    public static boolean hourlyDurationOk(int minutes) {
        return minutes >= MIN_HOURLY_MINUTES
                && minutes <= MAX_BOOKABLE_MINUTES
                && minutes % STEP_MINUTES == 0;
    }
}
```

Add `private BookslotTreatmentPricing pricing;` plus lombok getter/setter (class already has `@Getter @Setter @Accessors(chain = true)`) on `BookslotTreatment.java` after `durationMinutes`.

- [ ] **Step 4: Run tests**

Run: `cd /Users/s4mdeveloper/git/bookslot_server && "/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn" -o -Dtest=BookslotTreatmentPricingTest test`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
cd /Users/s4mdeveloper/git/bookslot_server
git add src/main/java/com/panasiuk/pidkati/model/bookslot/BookslotPricingMode.java \
  src/main/java/com/panasiuk/pidkati/model/bookslot/BookslotTreatmentPricing.java \
  src/main/java/com/panasiuk/pidkati/model/bookslot/BookslotTreatment.java \
  src/test/java/com/panasiuk/pidkati/model/bookslot/BookslotTreatmentPricingTest.java
git commit -m "$(cat <<'EOF'
feat: add nested treatment pricing for hourly services

EOF
)"
```

---

### Task 2: Treatment DTOs, admin save, seed (server)

**Repo:** `bookslot_server`

**Files:**
- Modify: `src/main/java/com/panasiuk/pidkati/dto/bookslot/TreatmentAdminDto.java`
- Modify: `src/main/java/com/panasiuk/pidkati/dto/bookslot/TreatmentPublicDto.java`
- Modify: `src/main/java/com/panasiuk/pidkati/service/bookslot/BookslotAdminTreatmentService.java`
- Modify: `src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotAdminTreatmentServiceTest.java`
- Modify: `src/main/java/com/panasiuk/pidkati/config/bookslot/BookslotSeedRunner.java`

**Interfaces:**
- Consumes: `BookslotTreatmentPricing.resolve/validate/applyMirrors`
- Produces: DTOs with `pricing`; admin create/replace throws `400 pricing_invalid`; seed writes FIXED `pricing`

- [ ] **Step 1: Write the failing tests**

In `BookslotAdminTreatmentServiceTest`, add (reuse existing mocks/setup):

```java
    @Test
    void create_hourlyPersistsPricingAndMirrors() {
        when(workspaceRepository.findById("ws")).thenReturn(Optional.of(new BookslotWorkspace().setId("ws")));
        when(treatmentRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        TreatmentAdminDto saved = service.create(new TreatmentAdminDto()
                .setWorkspaceId("ws")
                .setTitlesByLocale(new LinkedHashMap<>(Map.of("uk", "Photo")))
                .setPricing(new BookslotTreatmentPricing()
                        .setMode(BookslotPricingMode.HOURLY)
                        .setAmountMinorUnits(150000)
                        .setMinDurationMinutes(60)
                        .setMaxDurationMinutes(240)));

        assertEquals(BookslotPricingMode.HOURLY, saved.getPricing().getMode());
        assertEquals(150000L, saved.getPriceMinorUnits());
        assertEquals(60, saved.getDurationMinutes());
        ArgumentCaptor<BookslotTreatment> cap = ArgumentCaptor.forClass(BookslotTreatment.class);
        verify(treatmentRepository).save(cap.capture());
        assertEquals(60, cap.getValue().getPricing().getMinDurationMinutes());
    }

    @Test
    void create_rejectsHourlyWithBadRange() {
        when(workspaceRepository.findById("ws")).thenReturn(Optional.of(new BookslotWorkspace().setId("ws")));
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
                service.create(new TreatmentAdminDto()
                        .setWorkspaceId("ws")
                        .setTitlesByLocale(new LinkedHashMap<>(Map.of("uk", "Photo")))
                        .setPricing(new BookslotTreatmentPricing()
                                .setMode(BookslotPricingMode.HOURLY)
                                .setAmountMinorUnits(150000)
                                .setMinDurationMinutes(45)
                                .setMaxDurationMinutes(120))));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        assertEquals("pricing_invalid", ex.getReason());
        verify(treatmentRepository, never()).save(any());
    }
```

Add imports for `BookslotPricingMode`, `BookslotTreatmentPricing`, `ArgumentCaptor`, `never`, `any` as needed.

- [ ] **Step 2: Run tests — expect FAIL** (`pricing` missing on DTO / not validated)

Run: `cd /Users/s4mdeveloper/git/bookslot_server && "/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn" -o -Dtest=BookslotAdminTreatmentServiceTest test`

- [ ] **Step 3: Implement**

On `TreatmentAdminDto` add `private BookslotTreatmentPricing pricing;`.

`fromEntity`: after setting currency/duration, also:

```java
BookslotTreatmentPricing resolved = BookslotTreatmentPricing.resolve(t);
dto.setPricing(resolved);
dto.setPriceMinorUnits(resolved.getAmountMinorUnits());
dto.setDurationMinutes(BookslotTreatmentPricing.isHourly(resolved)
        ? resolved.getMinDurationMinutes()
        : resolved.getDurationMinutes());
```

`toEntity`: after building the entity from existing fields, call:

```java
BookslotTreatmentPricing resolved = pricing != null && pricing.getMode() != null
        ? pricing
        : BookslotTreatmentPricing.resolve(entity);
BookslotTreatmentPricing.applyMirrors(entity, resolved);
```

(`entity` here is the treatment being built — apply mirrors last so root fields match pricing.)

Same `setPricing(BookslotTreatmentPricing.resolve(t))` + mirror fields on `TreatmentPublicDto.fromEntity`.

`BookslotAdminTreatmentService.create` and `replace`: after `applyCurrency(dto)`, before/after `toEntity`:

```java
try {
    BookslotTreatmentPricing.validate(
            dto.getPricing() != null && dto.getPricing().getMode() != null
                    ? dto.getPricing()
                    : BookslotTreatmentPricing.resolve(dto.toEntity()));
} catch (IllegalArgumentException ex) {
    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, ex.getMessage());
}
```

Avoid double `toEntity` if that wipes ids — validate `dto.getPricing()` if present, else synthesize FIXED from `dto.getPriceMinorUnits()` / `dto.getDurationMinutes()`:

```java
BookslotTreatmentPricing candidate = dto.getPricing() != null && dto.getPricing().getMode() != null
        ? dto.getPricing()
        : new BookslotTreatmentPricing()
                .setMode(BookslotPricingMode.FIXED)
                .setAmountMinorUnits(dto.getPriceMinorUnits())
                .setDurationMinutes(dto.getDurationMinutes());
try {
    BookslotTreatmentPricing.validate(candidate);
    dto.setPricing(candidate);
} catch (IllegalArgumentException ex) {
    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, ex.getMessage());
}
```

Seed `upsertDemoTreatment`: after setting price/duration:

```java
BookslotTreatmentPricing.applyMirrors(treatment, new BookslotTreatmentPricing()
        .setMode(BookslotPricingMode.FIXED)
        .setAmountMinorUnits(price)
        .setDurationMinutes(minutes));
```

- [ ] **Step 4: Run tests**

`mvn -o -Dtest=BookslotAdminTreatmentServiceTest,BookslotTreatmentPricingTest test` — PASS.

- [ ] **Step 5: Commit** in `bookslot_server` — `feat: persist nested pricing on treatments`

---

### Task 3: Availability durationMinutes (server)

**Repo:** `bookslot_server`

**Files:**
- Modify: `src/main/java/com/panasiuk/pidkati/service/bookslot/BookslotAvailabilityService.java`
- Modify: `src/main/java/com/panasiuk/pidkati/controller/bookslot/BookslotPublicRestController.java`
- Modify: `src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotAvailabilityServiceTest.java`

**Interfaces:**
- Consumes: `BookslotTreatmentPricing.bookedDuration`
- Produces: `slots(workspaceId, treatmentId, from, to, Integer durationMinutes)`; HOURLY missing → `duration_required`; bad → `duration_invalid`; slot length = chosen duration; starts still every `SLOT_MINUTES` (15)

- [ ] **Step 1: Failing tests**

Add to `BookslotAvailabilityServiceTest`:

```java
    @Test
    void slotsForDay_hourlyLengthMustFitBeforeClose() {
        ZoneId zone = ZoneId.of("Europe/Prague");
        LocalDate day = LocalDate.now(zone).plusDays(3);
        BookslotWorkspace workspace = new BookslotWorkspace()
                .setIanaTimeZone("Europe/Prague")
                .setWeeklyHours(List.of(new WeeklyHourBlock()
                        .setDayOfWeek(day.getDayOfWeek().getValue())
                        .setOpensAt("09:00")
                        .setClosesAt("12:00")
                        .setClosed(false)));
        List<PublicSlotDto> slots = service.slotsForDay(workspace, day, zone, 180, List.of(), Instant.now());
        List<String> times = slots.stream().map(PublicSlotDto::getLocalTime).toList();
        assertTrue(times.contains("09:00"));
        assertTrue(!times.contains("09:15"));
        assertEquals("09:00", times.get(times.size() - 1));
    }
```

Add a test that uses a small package-visible helper or public method to resolve duration from a treatment — if `slots(...)` needs repositories, keep unit tests on `slotsForDay` and add a package-visible `resolveSlotDuration(BookslotTreatment, Integer requested)` tested directly:

```java
    @Test
    void resolveSlotDuration_hourlyRequiresParam() {
        BookslotTreatment t = new BookslotTreatment().setPricing(new BookslotTreatmentPricing()
                .setMode(BookslotPricingMode.HOURLY)
                .setAmountMinorUnits(100)
                .setMinDurationMinutes(60)
                .setMaxDurationMinutes(240));
        ResponseStatusException missing = assertThrows(ResponseStatusException.class,
                () -> BookslotAvailabilityService.resolveSlotDuration(t, null));
        assertEquals("duration_required", missing.getReason());
        assertEquals(90, BookslotAvailabilityService.resolveSlotDuration(t, 90));
    }
```

- [ ] **Step 2: Run — FAIL**

- [ ] **Step 3: Implement**

```java
    static int resolveSlotDuration(BookslotTreatment treatment, Integer requested) {
        try {
            return BookslotTreatmentPricing.bookedDuration(BookslotTreatmentPricing.resolve(treatment), requested);
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, ex.getMessage());
        }
    }

    public PublicAvailabilityDto slots(String workspaceId, String treatmentId, LocalDate from, LocalDate to,
                                       Integer durationMinutes) {
        // existing range/workspace/treatment checks
        int duration = resolveSlotDuration(treatment, durationMinutes);
        int occupied = duration;
        // if treatment.getBufferMinutes exists: occupied = duration + max(0, buffer)
        // slotsForDay(..., occupied or duration per buffer plan: overlap uses occupied, loop end uses duration
        // THIS TASK: no buffer field → pass `duration` as today
        for (LocalDate day = from; !day.isAfter(to); day = day.plusDays(1)) {
            byDate.put(day.toString(), slotsForDay(workspace, day, zone, duration, existing, now));
        }
        return new PublicAvailabilityDto().setSlotsByDate(byDate);
    }
```

Controller:

```java
    public PublicAvailabilityDto availability(
            @RequestParam String workspaceId,
            @RequestParam String treatmentId,
            @RequestParam String from,
            @RequestParam String to,
            @RequestParam(required = false) Integer durationMinutes) {
        return availabilityService.slots(workspaceId, treatmentId, LocalDate.parse(from), LocalDate.parse(to),
                durationMinutes);
    }
```

Update any other `slots(` call sites to pass `null` for duration (FIXED).

- [ ] **Step 4: Tests PASS** including existing `slotsForDay_*`

- [ ] **Step 5: Commit** — `feat: availability slots for chosen hourly duration`

---

### Task 4: Reservation create + snapshot (server)

**Repo:** `bookslot_server`

**Files:**
- Modify: `CreateReservationRequestDto.java` — `Integer durationMinutes`
- Modify: `ReservationTreatmentSnapshot.java` — `BookslotPricingMode pricingMode`, `long hourlyRateMinorUnits`
- Modify: `ReservationTreatmentSnapshotPublicDto.java` — map those fields
- Modify: `BookslotReservationService.java` — `requestReservation`, `createAdminReservation`
- Modify: `BookslotReservationServiceTest.java`

**Interfaces:**
- Consumes: `BookslotTreatmentPricing.bookedDuration`, `quoteMinorUnits`
- Produces: snapshot `durationMinutes` = booked; `priceMinorUnits` = quote; HOURLY sets `pricingMode=HOURLY` and `hourlyRateMinorUnits=amount`; FIXED ignores request duration; HOURLY missing → `duration_required`

- [ ] **Step 1: Failing tests** in `BookslotReservationServiceTest`

Reuse the consent/workspace stubs from `requestReservation_persistsPendingReservation`. Add:

```java
    @Test
    void requestReservation_hourlyQuotesChosenDuration() {
        when(workspaceRepository.findById("ws_oksananails"))
                .thenReturn(Optional.of(new BookslotWorkspace().setId("ws_oksananails").setPublished(true)));
        when(treatmentRepository.findById("trt_photo"))
                .thenReturn(Optional.of(new BookslotTreatment()
                        .setId("trt_photo")
                        .setWorkspaceId("ws_oksananails")
                        .setPublished(true)
                        .setTitlesByLocale(Map.of("uk", "Photo"))
                        .setPricing(new BookslotTreatmentPricing()
                                .setMode(BookslotPricingMode.HOURLY)
                                .setAmountMinorUnits(150000)
                                .setMinDurationMinutes(60)
                                .setMaxDurationMinutes(360))));
        when(reservationRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(patronService.upsertFromGuest(any(), any(), any(), any(), any())).thenReturn("ptr_demo");
        when(phoneNumberNormalizer.normalize("+420111222333")).thenReturn("+420111222333");

        service.requestReservation(new CreateReservationRequestDto()
                .setWorkspaceId("ws_oksananails")
                .setTreatmentId("trt_photo")
                .setStartsAt("2026-12-01T10:00:00Z")
                .setDurationMinutes(210)
                .setGuestGivenName("Anna")
                .setGuestFamilyName("Nová")
                .setGuestPhone("+420111222333")
                .setVisitorLocale("uk")
                .setGuestConsentAt("2026-12-09T12:00:00Z"));

        ArgumentCaptor<BookslotReservation> cap = ArgumentCaptor.forClass(BookslotReservation.class);
        verify(reservationRepository).save(cap.capture());
        var snap = cap.getValue().getTreatmentSnapshot();
        assertEquals(210, snap.getDurationMinutes());
        assertEquals(525000L, snap.getPriceMinorUnits());
        assertEquals(150000L, snap.getHourlyRateMinorUnits());
        assertEquals(BookslotPricingMode.HOURLY, snap.getPricingMode());
        verify(reservationPolicy).assertBookable(any(), any(), eq(210));
    }

    @Test
    void requestReservation_hourlyWithoutDurationFails() {
        when(workspaceRepository.findById("ws_oksananails"))
                .thenReturn(Optional.of(new BookslotWorkspace().setId("ws_oksananails").setPublished(true)));
        when(treatmentRepository.findById("trt_photo"))
                .thenReturn(Optional.of(new BookslotTreatment()
                        .setId("trt_photo")
                        .setWorkspaceId("ws_oksananails")
                        .setPublished(true)
                        .setPricing(new BookslotTreatmentPricing()
                                .setMode(BookslotPricingMode.HOURLY)
                                .setAmountMinorUnits(150000)
                                .setMinDurationMinutes(60)
                                .setMaxDurationMinutes(240))));
        when(phoneNumberNormalizer.normalize(any())).thenReturn("+420111222333");

        var ex = assertThrows(ResponseStatusException.class, () -> service.requestReservation(
                new CreateReservationRequestDto()
                        .setWorkspaceId("ws_oksananails")
                        .setTreatmentId("trt_photo")
                        .setStartsAt("2026-12-01T10:00:00Z")
                        .setGuestPhone("+420111222333")
                        .setGuestConsentAt("2026-12-09T12:00:00Z")));
        assertEquals("duration_required", ex.getReason());
        verify(reservationRepository, never()).save(any());
    }

    @Test
    void requestReservation_fixedIgnoresClientDuration() {
        // same stubs as persistsPendingReservation (60 min, 65000)
        // request durationMinutes 90
        // snapshot duration 60, price 65000, pricingMode FIXED, hourlyRate 0
    }
```

Fill the FIXED test using the existing gel treatment stub (price 65000, duration 60) and assert snapshot ignores `90`.

Admin: `createAdminReservation` HOURLY without duration → `duration_required`; with 90 → quote.

If `assertBookable` already takes buffer, pass `0` or treatment buffer; keep existing 3-arg verify matchers compiling.

- [ ] **Step 2: FAIL**

- [ ] **Step 3: Implement snapshot builder**

In `BookslotReservationService`, after loading treatment:

```java
BookslotTreatmentPricing pricing = BookslotTreatmentPricing.resolve(treatment);
int durationMinutes;
long priceMinorUnits;
try {
    durationMinutes = BookslotTreatmentPricing.bookedDuration(pricing, request.getDurationMinutes());
    priceMinorUnits = BookslotTreatmentPricing.quoteMinorUnits(pricing, durationMinutes);
} catch (IllegalArgumentException ex) {
    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, ex.getMessage());
}
reservationPolicy.assertBookable(workspace, startsAt, durationMinutes);
// if 4-arg assertBookable exists, pass buffer
ReservationTreatmentSnapshot snapshot = new ReservationTreatmentSnapshot()
        .setTreatmentId(treatment.getId())
        .setTitlesByLocale(treatment.getTitlesByLocale())
        .setPriceMinorUnits(priceMinorUnits)
        .setCurrency(BookslotCurrency.resolve(workspace.getDefaultCurrency(), treatment.getCurrency()))
        .setDurationMinutes(durationMinutes)
        .setPricingMode(pricing.getMode())
        .setHourlyRateMinorUnits(BookslotTreatmentPricing.isHourly(pricing) ? pricing.getAmountMinorUnits() : 0);
```

Same for `createAdminReservation` using `dto.getDurationMinutes()`.

Map new snapshot fields in `ReservationTreatmentSnapshotPublicDto.fromEmbed`.

- [ ] **Step 4: `mvn -o -Dtest=BookslotReservationServiceTest,BookslotAvailabilityServiceTest,BookslotTreatmentPricingTest test` PASS**

- [ ] **Step 5: Commit** — `feat: quote hourly duration on reservation create`

---

### Task 5: UI pricing helpers, types, APIs

**Repo:** `bookslot_ui`

**Files:**
- Create: `lib/bookslot/treatmentPricing.ts`
- Create: `lib/bookslot/treatmentPricing.test.ts`
- Modify: `lib/bookslot/types.ts`
- Modify: `lib/bookslot/treatmentsAdminApi.ts`
- Modify: `lib/bookslot/availabilityApi.ts`
- Create: `lib/bookslot/availabilityApi.test.ts` if none exists; else modify
- Modify: `lib/bookslot/reservationsApi.ts`
- Modify: `lib/bookslot/reservationsApi.test.ts`
- Modify: `lib/bookslot/onboardingTreatments.ts`
- Modify: `lib/bookslot/onboardingTreatments.test.ts`
- Modify: `lib/bookslot/mapReservationError.ts`
- Modify: `lib/bookslot/serviceCatalog.test.ts` (add `pricing` if fixtures break)

**Interfaces:**
- Produces: `TreatmentPricing`, `HOURLY_STEP_MINUTES=30`, `resolveTreatmentPricing`, `isHourlyPricing`, `hourlyDurationOptions`, `quoteHourlyMinorUnits`, `quoteTreatmentMinorUnits`, `isValidHourlyDuration`, `formatDurationRange`, `catalogPriceAmount`, `hourlyMinMax`
- `fetchPublicAvailability` optional `durationMinutes`
- `CreateReservationBody.durationMinutes?`
- `toOnboardingTreatments` includes `pricing: { mode: "FIXED", amountMinorUnits, durationMinutes }`

- [ ] **Step 1: Failing tests** — `lib/bookslot/treatmentPricing.test.ts` full file:

```ts
import { describe, expect, it } from "vitest";
import {
  catalogPriceAmount,
  formatDurationRange,
  hourlyDurationOptions,
  hourlyMinMax,
  isHourlyPricing,
  isValidHourlyDuration,
  quoteHourlyMinorUnits,
  quoteTreatmentMinorUnits,
  resolveTreatmentPricing,
} from "./treatmentPricing";

describe("resolveTreatmentPricing", () => {
  it("treats legacy root fields as FIXED", () => {
    const p = resolveTreatmentPricing({ priceMinorUnits: 65000, durationMinutes: 60 });
    expect(p).toEqual({ mode: "FIXED", amountMinorUnits: 65000, durationMinutes: 60 });
    expect(isHourlyPricing(p)).toBe(false);
  });

  it("prefers nested pricing", () => {
    const p = resolveTreatmentPricing({
      priceMinorUnits: 1,
      durationMinutes: 15,
      pricing: { mode: "HOURLY", amountMinorUnits: 150000, minDurationMinutes: 60, maxDurationMinutes: 360 },
    });
    expect(p.mode).toBe("HOURLY");
    expect(p.amountMinorUnits).toBe(150000);
    expect(isHourlyPricing(p)).toBe(true);
  });
});

describe("hourlyDurationOptions", () => {
  it("walks inclusive 30-minute steps", () => {
    expect(hourlyDurationOptions(60, 180)).toEqual([60, 90, 120, 150, 180]);
  });
});

describe("quoteHourlyMinorUnits", () => {
  it("matches server rounding", () => {
    expect(quoteHourlyMinorUnits(150000, 210)).toBe(525000);
    expect(quoteHourlyMinorUnits(99, 90)).toBe(149);
  });
});

describe("quoteTreatmentMinorUnits", () => {
  it("uses amount for FIXED and rate×hours for HOURLY", () => {
    expect(quoteTreatmentMinorUnits({ mode: "FIXED", amountMinorUnits: 45000, durationMinutes: 45 })).toBe(45000);
    expect(
      quoteTreatmentMinorUnits(
        { mode: "HOURLY", amountMinorUnits: 150000, minDurationMinutes: 60, maxDurationMinutes: 360 },
        210,
      ),
    ).toBe(525000);
  });
});

describe("isValidHourlyDuration", () => {
  const p = { mode: "HOURLY" as const, amountMinorUnits: 100, minDurationMinutes: 60, maxDurationMinutes: 240 };
  it("accepts in-range 30-minute values", () => {
    expect(isValidHourlyDuration(p, 90)).toBe(true);
    expect(isValidHourlyDuration(p, 45)).toBe(false);
    expect(isValidHourlyDuration(p, 300)).toBe(false);
  });
});

describe("formatDurationRange", () => {
  it("joins min and max with an en dash", () => {
    expect(formatDurationRange(60, 360, "uk")).toMatch(/1/);
    expect(formatDurationRange(60, 360, "uk")).toMatch(/6/);
    expect(formatDurationRange(60, 360, "uk")).toContain("–");
  });
});

describe("hourlyMinMax / catalogPriceAmount", () => {
  it("reads min max and rate from hourly pricing", () => {
    const p = resolveTreatmentPricing({
      pricing: { mode: "HOURLY", amountMinorUnits: 150000, minDurationMinutes: 60, maxDurationMinutes: 240 },
    });
    expect(hourlyMinMax(p)).toEqual({ min: 60, max: 240 });
    expect(catalogPriceAmount(p)).toBe(150000);
  });
});
```

Update `onboardingTreatments.test.ts` expected payload to include:

```ts
pricing: { mode: "FIXED", amountMinorUnits: 45000, durationMinutes: 60 },
```

Add `mapReservationError` cases: `duration_required` and `duration_invalid` → `errDurationInvalid` (key added in Task 6 — for this task map them to `errDateTime` **only if** Task 6 has not landed; prefer adding the copy key in Task 6 and mapping here to `errDurationInvalid` once the type exists). **This task:** map both codes to `errDateTime` so it compiles; Task 6 switches the key.

- [ ] **Step 2: FAIL**

- [ ] **Step 3: Implement `treatmentPricing.ts`**

```ts
import { formatDurationForLocale } from "./formatDuration";
import type { AppLocale } from "@/lib/i18n/locales";

export const HOURLY_STEP_MINUTES = 30;
export const MIN_HOURLY_MINUTES = 30;
export const MAX_BOOKABLE_MINUTES = 12 * 60;
export const DEFAULT_HOURLY_MIN_MINUTES = 60;
export const DEFAULT_HOURLY_MAX_MINUTES = 240;

export type TreatmentPricingMode = "FIXED" | "HOURLY";

export type TreatmentPricing = {
  mode: TreatmentPricingMode;
  amountMinorUnits: number;
  durationMinutes?: number;
  minDurationMinutes?: number;
  maxDurationMinutes?: number;
};

export function resolveTreatmentPricing(input: {
  pricing?: TreatmentPricing | null;
  priceMinorUnits?: number;
  durationMinutes?: number;
}): TreatmentPricing {
  if (input.pricing?.mode === "FIXED" || input.pricing?.mode === "HOURLY") {
    return input.pricing;
  }
  return {
    mode: "FIXED",
    amountMinorUnits: input.priceMinorUnits ?? 0,
    durationMinutes: input.durationMinutes ?? 0,
  };
}

export function isHourlyPricing(pricing: TreatmentPricing): boolean {
  return pricing.mode === "HOURLY";
}

export function hourlyDurationOptions(min: number, max: number): number[] {
  const out: number[] = [];
  for (let m = min; m <= max; m += HOURLY_STEP_MINUTES) out.push(m);
  return out;
}

export function quoteHourlyMinorUnits(rateMinorUnits: number, durationMinutes: number): number {
  return Math.round((rateMinorUnits * durationMinutes) / 60);
}

export function quoteTreatmentMinorUnits(pricing: TreatmentPricing, bookedDurationMinutes?: number): number {
  if (!isHourlyPricing(pricing)) return pricing.amountMinorUnits;
  return quoteHourlyMinorUnits(pricing.amountMinorUnits, bookedDurationMinutes ?? pricing.minDurationMinutes ?? 0);
}

export function isValidHourlyDuration(pricing: TreatmentPricing, durationMinutes: number): boolean {
  if (!isHourlyPricing(pricing)) return false;
  const min = pricing.minDurationMinutes ?? 0;
  const max = pricing.maxDurationMinutes ?? 0;
  return (
    durationMinutes >= min &&
    durationMinutes <= max &&
    durationMinutes % HOURLY_STEP_MINUTES === 0 &&
    durationMinutes >= MIN_HOURLY_MINUTES &&
    durationMinutes <= MAX_BOOKABLE_MINUTES
  );
}

export function hourlyMinMax(pricing: TreatmentPricing): { min: number; max: number } {
  return {
    min: pricing.minDurationMinutes ?? DEFAULT_HOURLY_MIN_MINUTES,
    max: pricing.maxDurationMinutes ?? DEFAULT_HOURLY_MAX_MINUTES,
  };
}

export function catalogPriceAmount(pricing: TreatmentPricing): number {
  return pricing.amountMinorUnits;
}

export function formatDurationRange(minMinutes: number, maxMinutes: number, locale: AppLocale | string): string {
  if (minMinutes === maxMinutes) return formatDurationForLocale(minMinutes, locale);
  return `${formatDurationForLocale(minMinutes, locale)}–${formatDurationForLocale(maxMinutes, locale)}`;
}
```

Types: add `pricing?: TreatmentPricing` on `TreatmentPublicDto` and snapshot `pricingMode?`, `hourlyRateMinorUnits?`. Admin DTO same `pricing?`.

`fetchPublicAvailability`: if `params.durationMinutes != null`, `u.searchParams.set("durationMinutes", String(params.durationMinutes))`.

`CreateReservationBody.durationMinutes?: number`.

`toOnboardingTreatments`: add `pricing: { mode: "FIXED", amountMinorUnits, durationMinutes }`. Extend payload type.

`draftsFromAdminTreatments`: resolve pricing so hourly rows still show rate/min if someone lands in onboarding (read-only mapping): amount from pricing, duration from FIXED duration or hourly min.

- [ ] **Step 4: `npx vitest run lib/bookslot/treatmentPricing.test.ts lib/bookslot/onboardingTreatments.test.ts lib/bookslot/reservationsApi.test.ts` PASS**

- [ ] **Step 5: Commit** in UI — `feat: add treatment pricing helpers for hourly services`

---

### Task 6: i18n copy

**Repo:** `bookslot_ui`

**Files:**
- Modify: `lib/i18n/ui-strings.ts`
- Modify: `lib/i18n/ui-strings.test.ts`
- Modify: `lib/i18n/bookslotTranslations.ts`
- Modify: `lib/bookslot/mapReservationError.ts` — map `duration_required` / `duration_invalid` → `errDurationInvalid`

**Interfaces:**
- Guest keys: `stepPickDuration`, `durationHoursNeeded`, `perHourSuffix`, `changeDuration`, `noFreeSlotsForDuration`, `errDurationInvalid`
- Admin keys: `pricingModeFixed`, `pricingModeHourly`, `pricePerHour`, `minDuration`, `maxDuration`, `hourlyStepHint`

Exact copy (use these strings):

| key | en | uk |
|---|---|---|
| stepPickDuration | How long? | На скільки? |
| durationHoursNeeded | How many hours do you need? | На скільки годин вам потрібно? |
| perHourSuffix | / h | / год |
| changeDuration | Change duration | Змінити тривалість |
| noFreeSlotsForDuration | No free times for this length. Try a shorter booking. | На таку тривалість немає вільного часу. Спробуйте коротше. |
| errDurationInvalid | That duration is not available for this service. | Така тривалість недоступна для цієї послуги. |
| pricingModeFixed | Fixed price | Фіксована ціна |
| pricingModeHourly | Hourly rate | Погодинна ставка |
| pricePerHour | Price per hour | Ціна за годину |
| minDuration | Minimum duration | Мінімальна тривалість |
| maxDuration | Maximum duration | Максимальна тривалість |
| hourlyStepHint | Guests pick a length in 30-minute steps. | Гість обирає тривалість кроком 30 хвилин. |

Other locales (real translations, not English clones for de/fr/es/pl/cs/ru/pt-BR):

- cs: `Na jak dlouho?` / `Kolik hodin potřebujete?` / `/ h` / `Změnit délku` / `Na tuto délku není volný termín. Zkuste kratší.` / `Tato délka u služby není dostupná.` / `Pevná cena` / `Hodinová sazba` / `Cena za hodinu` / `Minimální délka` / `Maximální délka` / `Hosté volí délku po 30 minutách.`
- ru: `На сколько?` / `На сколько часов вам нужно?` / `/ ч` / `Изменить длительность` / `На такую длительность нет свободного времени. Попробуйте короче.` / `Такая длительность недоступна для этой услуги.` / `Фиксированная цена` / `Почасовая ставка` / `Цена за час` / `Минимальная длительность` / `Максимальная длительность` / `Гость выбирает длительность шагом 30 минут.`
- de: `Wie lange?` / `Wie viele Stunden brauchen Sie?` / `/ Std` / `Dauer ändern` / `Für diese Dauer ist kein Termin frei. Kürzer versuchen.` / `Diese Dauer ist für die Leistung nicht verfügbar.` / `Festpreis` / `Stundensatz` / `Preis pro Stunde` / `Mindestdauer` / `Höchstdauer` / `Gäste wählen die Dauer in 30-Minuten-Schritten.`
- fr: `Combien de temps ?` / `Combien d’heures vous faut-il ?` / `/ h` / `Modifier la durée` / `Pas de créneau pour cette durée. Essayez plus court.` / `Cette durée n’est pas disponible pour cette prestation.` / `Prix fixe` / `Tarif horaire` / `Prix par heure` / `Durée minimale` / `Durée maximale` / `Le client choisit la durée par pas de 30 minutes.`
- es: `¿Cuánto tiempo?` / `¿Cuántas horas necesita?` / `/ h` / `Cambiar duración` / `No hay hueco para esa duración. Pruebe una más corta.` / `Esa duración no está disponible para este servicio.` / `Precio fijo` / `Tarifa por hora` / `Precio por hora` / `Duración mínima` / `Duración máxima` / `El cliente elige la duración en pasos de 30 minutos.`
- pl: `Jak długo?` / `Na ile godzin potrzebujesz?` / `/ godz` / `Zmień czas trwania` / `Brak wolnego terminu na tę długość. Spróbuj krócej.` / `Taka długość nie jest dostępna dla tej usługi.` / `Cena stała` / `Stawka godzinowa` / `Cena za godzinę` / `Minimalny czas` / `Maksymalny czas` / `Gość wybiera długość co 30 minut.`
- pt-BR: `Por quanto tempo?` / `Quantas horas você precisa?` / `/ h` / `Alterar duração` / `Não há horário para essa duração. Tente uma mais curta.` / `Essa duração não está disponível para este serviço.` / `Preço fixo` / `Valor por hora` / `Preço por hora` / `Duração mínima` / `Duração máxima` / `O cliente escolhe a duração em passos de 30 minutos.`

`uk`/`ru`/`cs`/`en` are full objects — add every key. `de`/`fr`/`es`/`pl`/`pt-BR` must **override** the new keys (they spread `en`). Admin: add fields to `BookslotAdminTranslations` and every `adminCs/En/Uk/Ru/De/Fr` object (es/pt-BR/pl inherit `en.admin` except `clientConsent` — override the new admin keys on those three spreads too).

Add `errDurationInvalid` to `BOOKING_ERROR_KEYS` in `ui-strings.test.ts`.

- [ ] **Step 2: `npx vitest run lib/i18n/ui-strings.test.ts lib/i18n/catalog-locale-integrity.test.ts` FAIL then PASS after adding strings**

- [ ] **Step 3: Commit** — `feat: add hourly-service copy`

---

### Task 7: Admin services form

**Repo:** `bookslot_ui`

**Files:**
- Modify: `app/admin/services/page.tsx`

**Interfaces:**
- Consumes: `resolveTreatmentPricing`, `isHourlyPricing`, `hourlyMinMax`, `DEFAULT_HOURLY_*`, `formatDurationRange`, `catalogPriceAmount`, admin copy keys from Task 6
- Produces: form can save `pricing: { mode, amountMinorUnits, durationMinutes }` or `{ mode: HOURLY, amountMinorUnits, minDurationMinutes, maxDurationMinutes }`

- [ ] **Step 1:** No page-level test harness — cover mapping with a small helper in `treatmentPricing.ts` if needed: `pricingFromAdminForm({ mode, amountMinorUnits, durationMinutes, minDurationMinutes, maxDurationMinutes })`. Add tests in `treatmentPricing.test.ts`:

```ts
import { pricingFromAdminForm } from "./treatmentPricing";

it("builds FIXED and HOURLY payloads", () => {
  expect(pricingFromAdminForm({
    mode: "FIXED",
    amountMinorUnits: 45000,
    durationMinutes: 45,
    minDurationMinutes: 60,
    maxDurationMinutes: 240,
  })).toEqual({ mode: "FIXED", amountMinorUnits: 45000, durationMinutes: 45 });
  expect(pricingFromAdminForm({
    mode: "HOURLY",
    amountMinorUnits: 150000,
    durationMinutes: 45,
    minDurationMinutes: 60,
    maxDurationMinutes: 240,
  })).toEqual({
    mode: "HOURLY",
    amountMinorUnits: 150000,
    minDurationMinutes: 60,
    maxDurationMinutes: 240,
  });
});
```

Implement `pricingFromAdminForm` in `treatmentPricing.ts`.

- [ ] **Step 2: FAIL then implement helper — PASS**

- [ ] **Step 3: Form UI**

Extend `EMPTY_FORM`:

```ts
  pricingMode: "FIXED" as "FIXED" | "HOURLY",
  minHours: "1",
  minMinutes: "0",
  maxHours: "4",
  maxMinutes: "0",
```

`startEdit`: `resolveTreatmentPricing(item)`; if hourly, split min/max into the four fields; minutes only `"0"` or `"30"`.

Segmented two buttons after the price field (or before duration): `t.admin.pricingModeFixed` / `t.admin.pricingModeHourly`. Switching to hourly snaps duration up to a 30-minute min (`Math.ceil(duration/30)*30` at least 30) and max = `Math.max(min, 240)`. Switching to fixed sets duration = min.

FIXED: existing hours/minutes. Label price with `t.admin.price`.

HOURLY: label `t.admin.pricePerHour`; two duration rows min/max; minute `<select>` options 0 and 30; hint `t.admin.hourlyStepHint`.

`handleSave`: `pricing: pricingFromAdminForm({ mode: form.pricingMode, amountMinorUnits: priceMinor, durationMinutes: combineDuration(...), minDurationMinutes: combineDuration(minHours, minMinutes), maxDurationMinutes: combineDuration(maxHours, maxMinutes) })`. Still send root mirrors (`priceMinorUnits`, `durationMinutes`: hourly min or fixed duration).

List row: if hourly, `formatMinorUnits(amount) + " " + t.admin.pricePerHour` is too long — use `formatMinorUnits(...) + " " + /* guest suffix is ui-strings; admin can use */`. **Use `t.admin.pricePerHour` only as the input label.** List uses the same pattern as catalog: `formatMinorUnits(catalogPriceAmount(p), ...) + " / …"`. Add is messy across admin locales — concatenate `formatMinorUnits` + `" · "` + `formatDurationRange`. For the rate, append `t.admin.pricingModeHourly` only if needed. Spec: show rate with per-hour suffix. Import `uiStrings(locale).perHourSuffix` in the admin page (guest suffix is the display unit; acceptable in admin list).

```ts
const pricing = resolveTreatmentPricing(item);
const priceLabel = `${formatMinorUnits(catalogPriceAmount(pricing), ...)} ${isHourlyPricing(pricing) ? uiStrings(locale).perHourSuffix : ""}`.trim();
const durationLabel = isHourlyPricing(pricing)
  ? formatDurationRange(hourlyMinMax(pricing).min, hourlyMinMax(pricing).max, locale)
  : formatDurationForLocale(pricing.durationMinutes ?? item.durationMinutes, locale);
```

- [ ] **Step 4: `npx vitest run lib/bookslot/treatmentPricing.test.ts` PASS**

- [ ] **Step 5: Commit** — `feat: configure hourly pricing on admin services`

---

### Task 8: Public catalog, booking duration step, admin calendar default

**Repo:** `bookslot_ui`

**Files:**
- Modify: `components/salon/SalonServices.tsx`
- Modify: `components/salon/booking/BookingSheet.tsx`
- Modify: `lib/bookslot/availabilityApi.ts` (already has param from Task 5)
- Modify: `components/admin/BusyBlockDialog.tsx`
- Modify: `components/admin/CalendarEventDialog.tsx` only if it picks default treatment duration
- Modify: `lib/bookslot/serviceCatalog.test.ts` fixtures if needed

**Interfaces:**
- Consumes: helpers + `perHourSuffix`, `stepPickDuration`, `durationHoursNeeded`, `changeDuration`, `noFreeSlotsForDuration`
- Produces: hourly catalog labels; BookingSheet step `"duration"`; availability fetch with chosen minutes; POST `durationMinutes`; busy dialog default length = hourly min

- [ ] **Step 1: Add `lib/bookslot/treatmentDisplay.ts` + test** (keep BookingSheet thinner):

```ts
import { formatMinorUnits } from "./localized";
import { formatDurationForLocale } from "./formatDuration";
import {
  catalogPriceAmount,
  formatDurationRange,
  hourlyMinMax,
  isHourlyPricing,
  resolveTreatmentPricing,
  type TreatmentPricing,
} from "./treatmentPricing";
import type { AppLocale } from "@/lib/i18n/locales";

export function catalogPriceLabel(
  pricing: TreatmentPricing,
  currency: string,
  intl: string,
  perHourSuffix: string,
): string {
  const amount = formatMinorUnits(catalogPriceAmount(pricing), currency, intl);
  return isHourlyPricing(pricing) ? `${amount} ${perHourSuffix}` : amount;
}

export function catalogDurationLabel(pricing: TreatmentPricing, locale: AppLocale): string {
  if (isHourlyPricing(pricing)) {
    const { min, max } = hourlyMinMax(pricing);
    return formatDurationRange(min, max, locale);
  }
  return formatDurationForLocale(pricing.durationMinutes ?? 0, locale);
}
```

Test: hourly 150000 CZK en → matches `/h`; duration 60–360 uk contains `–`.

- [ ] **Step 2: FAIL then implement helper — PASS**

- [ ] **Step 3: Wire UI**

`SalonServices.tsx`: `const pricing = resolveTreatmentPricing(treatment);` replace price/duration pills with `catalogPriceLabel` / `catalogDurationLabel`.

`BookingSheet.tsx`:
- `type Step = "service" | "duration" | "date" | "time" | "contact" | "done"`
- state `durationMinutes: number | null`
- `pickService`: if `isHourlyPricing(resolveTreatmentPricing(t))` → set duration to min, step `"duration"`; else step `"date"`, duration null
- Duration step: back → service; heading `copy.durationHoursNeeded`; buttons for `hourlyDurationOptions(min, max)` showing `formatDurationForLocale` + live `formatMinorUnits(quoteTreatmentMinorUnits(pricing, minutes))`; Continue/`copy.next` → date
- `refreshSlots` passes `durationMinutes` when hourly
- `useEffect` deps include `durationMinutes`
- Changing duration clears date/slot
- Date empty copy: `copy.noFreeSlotsForDuration` when hourly and `bookableDates.size === 0`
- Contact summary: show chosen duration + quoted total (not raw rate)
- `requestReservation` includes `durationMinutes` when hourly
- Steps array / header: insert `copy.stepPickDuration` when hourly
- Date back button: hourly → duration (not service); duration step has change service

`BusyBlockDialog.tsx`: when a treatment is selected, default length = `isHourlyPricing(p) ? hourlyMinMax(p).min : treatment.durationMinutes`.

Admin calendar `saveBusy` already sends from–to duration; server validates. Optional: if hourly and duration invalid, setError from `t.admin` — existing `mapCalendarSaveError` should map `duration_invalid` if it already maps unknown to a generic; if not, add that mapping next to other calendar errors.

- [ ] **Step 4: `npx vitest run lib/bookslot/treatmentPricing.test.ts lib/bookslot/treatmentDisplay.test.ts lib/i18n/catalog-locale-integrity.test.ts` PASS**

- [ ] **Step 5: Commit** — `feat: let guests pick hourly booking length`

---

## Self-review (plan vs spec)

| Spec item | Task |
|---|---|
| Nested `pricing` + resolve legacy | 1–2 |
| 30-min step, 15-min starts | 1, 3, 5 |
| Duration before date | 8 |
| Fit in opening hours | 3 (existing loop) |
| Catalog rate + suffix | 6, 8 |
| Quote rounding | 1, 5 |
| Snapshot sale line | 4 |
| `duration_required` / `duration_invalid` / `pricing_invalid` | 2–4, 6 |
| Admin form min/max | 7 |
| Admin calendar default min | 8 |
| Onboarding FIXED + `pricing` | 5 |
| Buffer compose-only | 3–4 constraints |
| Email uses snapshot total | 4 (no template change) |
