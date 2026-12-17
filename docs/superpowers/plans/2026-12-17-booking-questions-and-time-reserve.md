# Booking questions and time reserve Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Subagents MUST use superpowers:test-driven-development (failing test first).

**Goal:** Per-service booking questions (max 5, required/optional) with a guest step after time, answers on calendar and email (never translated), plus a time reserve that extends occupancy, with Redis lock + unique 15-minute occupancy ticks so two clients cannot keep the same window.

**Architecture:** `bufferMinutes` and `bookingQuestions[]` live on `BookslotTreatment`. Occupied window is `[startsAt, startsAt + duration + buffer)`. Writes take a per-workspace Redis `SET NX` lock, re-check overlap, insert unique occupancy ticks, then save the reservation. Answers snapshot `promptByLocale` + raw `answer` on the reservation.

**Tech Stack:** Spring Boot + Mongo + Redis (`bookslot_server`); Next.js App Router + vitest (`bookslot_ui`). Maven: `/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn`. UI tests: `npx vitest run`.

**Spec:** `docs/superpowers/specs/2026-12-17-booking-questions-and-time-reserve-design.md`

## Global Constraints

- Two repos: `/Users/s4mdeveloper/git/bookslot_server` and `/Users/s4mdeveloper/git/bookslot_ui`. Server tasks commit in the server repo; UI tasks commit in the UI repo.
- Max **5** questions; prompt **200** chars; answer **200** chars.
- Question prompts go through existing owner-copy translation (`bookingQuestion.{id}`). Guest **answers are never translated**.
- Occupied minutes = `durationMinutes + max(0, bufferMinutes)`. Buffer default **0**. Buffer max **12 * 60**. Duration still min 15.
- Opening hours check **duration only**; buffer may extend past close.
- Occupancy ticks: 15 minutes (`BookslotAvailabilityService.SLOT_MINUTES`), unique `{workspaceId, slotStart}`. Insert ticks **before** the reservation. DuplicateKey → `409 slot_conflict`. Free ticks on CANCELLED and delete.
- Redis lock key `bookslot:ws-book:{workspaceId}`, TTL **3s**, **8** retries **25ms** apart, then `409 slot_conflict`. In-process stripe fallback when Redis is null/down.
- Lock `requestReservation`, `createAdminReservation`, `createBusyBlocks`. Unlock before async notify.
- Guest flow: `service → date → time → questions (if any) → contact → done`. Required questions first, then optional.
- Copy only from i18n modules (`ui-strings.ts`, `bookslotTranslations.ts`, `email_*.properties`). Latin locales must not contain Cyrillic.
- Locales: `uk`, `ru`, `en`, `de`, `fr`, `es`, `pt-BR`, `cs`, `pl`.
- TDD: failing test first. Commit only files listed in the task. Never `git add -A`. Do not stage unrelated dirty files.
- Work on branch `feat/booking-questions-time-reserve` in **both** repos.

---

## File map

### Server

| File | Role |
|---|---|
| `src/main/java/com/panasiuk/pidkati/service/bookslot/BookslotSlotOccupancy.java` | Tick instants + occupied minutes |
| `src/main/java/com/panasiuk/pidkati/model/bookslot/BookslotSlotOccupancyTick.java` | Mongo document |
| `src/main/java/com/panasiuk/pidkati/repository/bookslot/BookslotSlotOccupancyRepository.java` | Insert/delete ticks |
| `src/main/java/com/panasiuk/pidkati/service/bookslot/BookslotWorkspaceBookingLock.java` | Redis SET NX + process fallback |
| `BookslotReservationPolicy` | Overlap uses occupied minutes; hours use duration |
| `BookslotAvailabilityService` | Slot generation uses treatment duration+buffer vs snapshot occupied minutes |
| `BookslotTreatment`, `TreatmentAdminDto`, `TreatmentPublicDto` | `bufferMinutes`, `bookingQuestions` |
| `ReservationTreatmentSnapshot` (+ public DTO) | `bufferMinutes` |
| `BookslotReservation`, `ReservationPublicDto`, `CreateReservationRequestDto` | `bookingAnswers` |
| `BookslotReservationService` | Lock, ticks, answers validation, snapshot buffer |
| `OwnerCopyTranslationService` | Jobs per `bookingQuestion.{id}` |
| `BookslotNewBookingNotifier`, email template, `email_*.properties` | Answers block |
| tests next to the classes | |

### UI

| File | Role |
|---|---|
| `lib/bookslot/types.ts` | Treatment + reservation fields |
| `lib/bookslot/treatmentsAdminApi.ts` | Admin DTO |
| `lib/bookslot/reservationsApi.ts` | POST answers |
| `lib/bookslot/formatDuration.ts` | `combineBufferMinutes` (allows 0) |
| `lib/i18n/ui-strings.ts` | Guest step copy |
| `lib/i18n/bookslotTranslations.ts` | Admin copy |
| `app/admin/services/page.tsx` | Reserve + questions editor |
| `components/salon/booking/BookingSheet.tsx` | Questions step |
| `components/admin/CalendarEventDialog.tsx` | Answers block |
| tests next to modules | |

---

### Task 1: Occupancy ticks helper

**Repo:** `bookslot_server`

**Files:**
- Create: `src/main/java/com/panasiuk/pidkati/service/bookslot/BookslotSlotOccupancy.java`
- Create: `src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotSlotOccupancyTest.java`
- Create: `src/main/java/com/panasiuk/pidkati/model/bookslot/BookslotSlotOccupancyTick.java`
- Create: `src/main/java/com/panasiuk/pidkati/repository/bookslot/BookslotSlotOccupancyRepository.java`

**Interfaces:**
- Consumes: `BookslotAvailabilityService.SLOT_MINUTES` (15), `ReservationTreatmentSnapshot`
- Produces: `BookslotSlotOccupancy.occupiedMinutes(snapshot)`, `occupiedMinutes(duration, buffer)`, `ticks(startsAt, occupiedMinutes)`, document + repository `deleteByReservationId`

- [ ] **Step 1: Write the failing test**

`src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotSlotOccupancyTest.java`:

```java
package com.panasiuk.pidkati.service.bookslot;

import com.panasiuk.pidkati.model.bookslot.ReservationTreatmentSnapshot;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class BookslotSlotOccupancyTest {

    @Test
    void occupiedMinutes_addsBufferAndTreatsMissingAsZero() {
        assertEquals(60, BookslotSlotOccupancy.occupiedMinutes(60, 0));
        assertEquals(120, BookslotSlotOccupancy.occupiedMinutes(60, 60));
        assertEquals(60, BookslotSlotOccupancy.occupiedMinutes(new ReservationTreatmentSnapshot().setDurationMinutes(60)));
        assertEquals(90, BookslotSlotOccupancy.occupiedMinutes(
                new ReservationTreatmentSnapshot().setDurationMinutes(60).setBufferMinutes(30)));
        assertEquals(60, BookslotSlotOccupancy.occupiedMinutes(null));
    }

    @Test
    void ticks_coverHalfOpenWindowInFifteenMinuteSteps() {
        Instant start = Instant.parse("2026-12-17T12:00:00Z");
        List<Instant> hour = BookslotSlotOccupancy.ticks(start, 60);
        assertEquals(List.of(
                Instant.parse("2026-12-17T12:00:00Z"),
                Instant.parse("2026-12-17T12:15:00Z"),
                Instant.parse("2026-12-17T12:30:00Z"),
                Instant.parse("2026-12-17T12:45:00Z")), hour);

        List<Instant> withBuffer = BookslotSlotOccupancy.ticks(start, 120);
        assertEquals(8, withBuffer.size());
        assertEquals(Instant.parse("2026-12-17T13:45:00Z"), withBuffer.get(7));
        assertEquals(List.of(), BookslotSlotOccupancy.ticks(start, 0));
    }
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `"/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn" -q -o -Dtest=BookslotSlotOccupancyTest test`

Expected: FAIL, class not found.

- [ ] **Step 3: Write minimal implementation**

`BookslotSlotOccupancy.java`:

```java
package com.panasiuk.pidkati.service.bookslot;

import com.panasiuk.pidkati.model.bookslot.ReservationTreatmentSnapshot;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

public final class BookslotSlotOccupancy {

    private BookslotSlotOccupancy() {}

    public static int occupiedMinutes(ReservationTreatmentSnapshot snapshot) {
        if (snapshot == null) {
            return 60;
        }
        return occupiedMinutes(snapshot.getDurationMinutes(), snapshot.getBufferMinutes());
    }

    public static int occupiedMinutes(int durationMinutes, int bufferMinutes) {
        int duration = durationMinutes > 0 ? durationMinutes : 60;
        int buffer = Math.max(0, bufferMinutes);
        return duration + buffer;
    }

    public static List<Instant> ticks(Instant startsAt, int occupiedMinutes) {
        if (startsAt == null || occupiedMinutes <= 0) {
            return List.of();
        }
        List<Instant> ticks = new ArrayList<>();
        Instant end = startsAt.plusSeconds(occupiedMinutes * 60L);
        int step = BookslotAvailabilityService.SLOT_MINUTES;
        for (Instant t = startsAt; t.isBefore(end); t = t.plusSeconds(step * 60L)) {
            ticks.add(t);
        }
        return List.copyOf(ticks);
    }
}
```

`BookslotSlotOccupancyTick.java`:

```java
package com.panasiuk.pidkati.model.bookslot;

import lombok.Getter;
import lombok.Setter;
import lombok.experimental.Accessors;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Getter
@Setter
@Accessors(chain = true)
@Document(collection = "bookslot_slot_occupancy")
@CompoundIndex(name = "workspace_slot", def = "{ 'workspaceId': 1, 'slotStart': 1 }", unique = true)
public class BookslotSlotOccupancyTick {
    @Id
    private String id;
    private String workspaceId;
    private Instant slotStart;
    @Indexed
    private String reservationId;
}
```

`BookslotSlotOccupancyRepository.java`:

```java
package com.panasiuk.pidkati.repository.bookslot;

import com.panasiuk.pidkati.model.bookslot.BookslotSlotOccupancyTick;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface BookslotSlotOccupancyRepository extends MongoRepository<BookslotSlotOccupancyTick, String> {
    void deleteByReservationId(String reservationId);
}
```

Add `private int bufferMinutes;` to `ReservationTreatmentSnapshot.java` (default 0).

- [ ] **Step 4: Run tests and make sure they pass**

Run: `"/Applications/IntelliJ IDEA.app/Contents/plugins/maven/lib/maven3/bin/mvn" -q -o -Dtest=BookslotSlotOccupancyTest test`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/main/java/com/panasiuk/pidkati/service/bookslot/BookslotSlotOccupancy.java \
  src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotSlotOccupancyTest.java \
  src/main/java/com/panasiuk/pidkati/model/bookslot/BookslotSlotOccupancyTick.java \
  src/main/java/com/panasiuk/pidkati/repository/bookslot/BookslotSlotOccupancyRepository.java \
  src/main/java/com/panasiuk/pidkati/model/bookslot/ReservationTreatmentSnapshot.java
git commit -m "$(cat <<'EOF'
feat: add 15-minute occupancy ticks helper

EOF
)"
```

---

### Task 2: Workspace booking lock

**Repo:** `bookslot_server`

**Files:**
- Create: `src/main/java/com/panasiuk/pidkati/service/bookslot/BookslotWorkspaceBookingLock.java`
- Create: `src/test/java/com/panasiuk/pidkati/service/bookslot/BookslotWorkspaceBookingLockTest.java`

**Interfaces:**
- Consumes: optional `RedisTemplate<String, String>` (`@Autowired(required = false)`)
- Produces: `<T> T withLock(String workspaceId, Supplier<T> body)` throws `ResponseStatusException 409 slot_conflict` if lock not acquired

- [ ] **Step 1: Write the failing test**

```java
package com.panasiuk.pidkati.service.bookslot;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.ValueOperations;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BookslotWorkspaceBookingLockTest {

    @Mock RedisTemplate<String, String> redis;
    @Mock ValueOperations<String, String> values;

    @Test
    void processFallback_runsBodyWhenRedisIsNull() {
        var lock = new BookslotWorkspaceBookingLock(null);
        assertEquals("ok", lock.withLock("ws1", () -> "ok"));
    }

    @Test
    void redis_setIfAbsentRunsBodyAndDeletesKey() {
        when(redis.opsForValue()).thenReturn(values);
        when(values.setIfAbsent(eq("bookslot:ws-book:ws1"), eq("1"), eq(Duration.ofSeconds(3))))
                .thenReturn(true);
        var lock = new BookslotWorkspaceBookingLock(redis);
        assertEquals(7, lock.withLock("ws1", () -> 7));
        verify(redis).delete("bookslot:ws-book:ws1");
    }

    @Test
    void redis_conflictAfterRetries() {
        when(redis.opsForValue()).thenReturn(values);
        when(values.setIfAbsent(any(), any(), any())).thenReturn(false);
        var lock = new BookslotWorkspaceBookingLock(redis, 2, 1);
        var ex = assertThrows(ResponseStatusException.class, () -> lock.withLock("ws1", () -> "no"));
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        assertEquals("slot_conflict", ex.getReason());
        verify(redis, never()).delete(any(String.class));
    }

    @Test
    void redisException_fallsBackToProcessLock() {
        when(redis.opsForValue()).thenThrow(new RuntimeException("down"));
        var lock = new BookslotWorkspaceBookingLock(redis);
        AtomicInteger n = new AtomicInteger();
        assertEquals(1, lock.withLock("ws1", n::incrementAndGet));
    }
}
```

- [ ] **Step 2: Run to verify fail**

`mvn -q -o -Dtest=BookslotWorkspaceBookingLockTest test` → FAIL class not found.

- [ ] **Step 3: Implement**

```java
package com.panasiuk.pidkati.service.bookslot;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.util.function.Supplier;

@Component
public class BookslotWorkspaceBookingLock {

    static final String KEY_PREFIX = "bookslot:ws-book:";
    static final Duration TTL = Duration.ofSeconds(3);
    static final int DEFAULT_RETRIES = 8;
    static final long DEFAULT_RETRY_MS = 25;
    private static final int STRIPES = 256;

    private final RedisTemplate<String, String> redisTemplate;
    private final int retries;
    private final long retryMs;
    private final Object[] stripes = new Object[STRIPES];

    @Autowired
    public BookslotWorkspaceBookingLock(
            @Autowired(required = false) RedisTemplate<String, String> redisTemplate) {
        this(redisTemplate, DEFAULT_RETRIES, DEFAULT_RETRY_MS);
    }

    BookslotWorkspaceBookingLock(RedisTemplate<String, String> redisTemplate, int retries, long retryMs) {
        this.redisTemplate = redisTemplate;
        this.retries = retries;
        this.retryMs = retryMs;
        for (int i = 0; i < STRIPES; i++) {
            stripes[i] = new Object();
        }
    }

    public <T> T withLock(String workspaceId, Supplier<T> body) {
        String key = KEY_PREFIX + workspaceId;
        if (redisTemplate != null) {
            try {
                if (tryRedis(key)) {
                    try {
                        return body.get();
                    } finally {
                        try {
                            redisTemplate.delete(key);
                        } catch (Exception ignored) {
                            // TTL expires the key
                        }
                    }
                }
                throw conflict();
            } catch (ResponseStatusException e) {
                throw e;
            } catch (RuntimeException redisDown) {
                return withProcessLock(workspaceId, body);
            }
        }
        return withProcessLock(workspaceId, body);
    }

    private boolean tryRedis(String key) {
        for (int i = 0; i < retries; i++) {
            Boolean ok = redisTemplate.opsForValue().setIfAbsent(key, "1", TTL);
            if (Boolean.TRUE.equals(ok)) {
                return true;
            }
            if (i < retries - 1) {
                try {
                    Thread.sleep(retryMs);
                } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                    return false;
                }
            }
        }
        return false;
    }

    private <T> T withProcessLock(String workspaceId, Supplier<T> body) {
        synchronized (stripeFor(workspaceId)) {
            return body.get();
        }
    }

    private Object stripeFor(String workspaceId) {
        if (workspaceId == null || workspaceId.isBlank()) {
            return stripes[0];
        }
        return stripes[Math.floorMod(workspaceId.hashCode(), STRIPES)];
    }

    private static ResponseStatusException conflict() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "slot_conflict");
    }
}
```

- [ ] **Step 4: Tests pass** (`-Dtest=BookslotWorkspaceBookingLockTest`)
- [ ] **Step 5: Commit** `feat: add per-workspace booking lock`

---

### Task 3: Buffer occupancy in policy and availability

**Repo:** `bookslot_server`

**Files:**
- Modify: `BookslotReservationPolicy.java` — overlap uses occupied minutes; query window ±12h; `assertBookable(workspace, startsAt, durationMinutes, bufferMinutes)`; opening hours still duration-only
- Modify: `BookslotReservationPolicyTest.java`
- Modify: `BookslotAvailabilityService.java` — `slotsForDay` takes treatment occupied minutes and uses `BookslotSlotOccupancy.occupiedMinutes` for existing
- Modify: `BookslotAvailabilityServiceTest.java`
- Modify: `ReservationTreatmentSnapshotPublicDto.java` — map `bufferMinutes`

**Interfaces:**
- Consumes: `BookslotSlotOccupancy`
- Produces: `assertBookable(..., int durationMinutes, int bufferMinutes)`; keep overload that passes buffer `0` if needed so existing callers compile until Task 4

- [ ] **Step 1: Failing tests**

Add to `BookslotReservationPolicyTest`:

```java
@Test
void assertNoOverlap_bufferBlocksFollowingHour() {
    ZoneId zone = ZoneId.of("Europe/Prague");
    Instant at13 = LocalDate.now(zone).plusDays(1).atTime(13, 0).atZone(zone).toInstant();
    BookslotReservation existing = new BookslotReservation()
            .setWorkspaceId("ws1")
            .setStatus(BookslotReservationStatus.CONFIRMED)
            .setStartsAt(at13)
            .setTreatmentSnapshot(new ReservationTreatmentSnapshot()
                    .setDurationMinutes(60)
                    .setBufferMinutes(60));
    when(reservationRepository.findByWorkspaceIdAndStartsAtBetweenOrderByStartsAtAsc(eq("ws1"), any(), any()))
            .thenReturn(List.of(existing));

    Instant at14 = at13.plusSeconds(3600);
    var ex = assertThrows(ResponseStatusException.class,
            () -> policy.assertNoOverlap("ws1", at14, 60, 0));
    assertEquals("slot_conflict", ex.getReason());

    Instant at15 = at13.plusSeconds(7200);
    assertDoesNotThrow(() -> policy.assertNoOverlap("ws1", at15, 60, 0));
}

@Test
void assertWithinOpeningHours_allowsBufferPastClose() {
    ZoneId zone = ZoneId.of("Europe/Prague");
    LocalDate day = LocalDate.now(zone).plusDays(2);
    int dow = day.getDayOfWeek().getValue();
    BookslotWorkspace workspace = new BookslotWorkspace()
            .setIanaTimeZone("Europe/Prague")
            .setWeeklyHours(List.of(new WeeklyHourBlock()
                    .setDayOfWeek(dow)
                    .setOpensAt("09:00")
                    .setClosesAt("17:00")
                    .setClosed(false)));
    Instant at16 = day.atTime(16, 0).atZone(zone).toInstant();
    assertDoesNotThrow(() -> policy.assertWithinOpeningHours(workspace, at16, 60));
}
```

Add to `BookslotAvailabilityServiceTest`:

```java
@Test
void slotsForDay_hidesStartsInsideExistingBuffer() {
    ZoneId zone = ZoneId.of("Europe/Prague");
    LocalDate day = LocalDate.now(zone).plusDays(3);
    Instant busy = day.atTime(13, 0).atZone(zone).toInstant();
    BookslotWorkspace workspace = new BookslotWorkspace()
            .setIanaTimeZone("Europe/Prague")
            .setWeeklyHours(List.of(new WeeklyHourBlock()
                    .setDayOfWeek(day.getDayOfWeek().getValue())
                    .setOpensAt("12:00")
                    .setClosesAt("16:00")
                    .setClosed(false)));
    BookslotReservation existing = new BookslotReservation()
            .setStatus(BookslotReservationStatus.CONFIRMED)
            .setStartsAt(busy)
            .setTreatmentSnapshot(new ReservationTreatmentSnapshot()
                    .setDurationMinutes(60)
                    .setBufferMinutes(60));
    List<String> times = service.slotsForDay(workspace, day, zone, 120, List.of(existing), Instant.now())
            .stream().map(PublicSlotDto::getLocalTime).toList();
    assertTrue(!times.contains("13:00"));
    assertTrue(!times.contains("14:00"));
    assertTrue(times.contains("15:00"));
}
```

Update `slotsForDay` signature: last duration arg is **occupied minutes of the treatment being booked** (duration+buffer). Existing test that passes `60` stays valid (buffer 0).

- [ ] **Step 2: Fail**
- [ ] **Step 3: Implement**

`overlapsExisting`: for each existing reservation, `otherOccupied = BookslotSlotOccupancy.occupiedMinutes(snapshot)`; new window uses `BookslotSlotOccupancy.occupiedMinutes(duration, buffer)`.

`assertNoOverlap(workspaceId, startsAt, durationMinutes, bufferMinutes)`: window from `startsAt.minus(12, HOURS)` to `startsAt.plus(12, HOURS).plus(occupied)`.

`assertBookable(workspace, startsAt, duration, buffer)`: past + lead + `assertWithinOpeningHours(workspace, startsAt, duration)` + `assertNoOverlap(..., duration, buffer)`.

`slotsForDay(..., int treatmentOccupiedMinutes, ...)`: overlap check `overlapsExisting(startsAt, treatmentOccupiedMinutes, 0, existing)` **or** pass duration=treatmentOccupiedMinutes and buffer=0 for the candidate (candidate occupied minutes already include buffer). Candidate window must use treatmentOccupiedMinutes as the occupied length.

Simplest: change `overlapsExisting` to:

```java
public boolean overlapsExisting(Instant startsAt, int occupiedMinutes, List<BookslotReservation> existing) {
    Instant endsAt = startsAt.plusSeconds(occupiedMinutes * 60L);
    for (BookslotReservation r : existing) {
        if (r.getStatus() == BookslotReservationStatus.CANCELLED) continue;
        int other = BookslotSlotOccupancy.occupiedMinutes(r.getTreatmentSnapshot());
        Instant rEnd = r.getStartsAt().plusSeconds(other * 60L);
        if (startsAt.isBefore(rEnd) && endsAt.isAfter(r.getStartsAt())) return true;
    }
    return false;
}
```

Availability: `int occupied = BookslotSlotOccupancy.occupiedMinutes(treatment.getDurationMinutes(), treatment.getBufferMinutes());` then `slotsForDay(..., occupied, ...)`.

Keep a 3-arg `assertBookable`/`assertNoOverlap` that passes buffer 0 so Task 3 compiles before Task 4, **or** update all call sites in this task. Prefer updating call sites that already have the treatment: `BookslotAvailabilityService.slots` uses treatment buffer; `assertBookable` callers still pass duration only via overload.

Add `@CompoundIndex` on `BookslotReservation`: `{ 'workspaceId': 1, 'startsAt': 1 }`.

Map `bufferMinutes` in `ReservationTreatmentSnapshotPublicDto.fromEmbed`.

- [ ] **Step 4: Pass** `-Dtest=BookslotReservationPolicyTest,BookslotAvailabilityServiceTest`
- [ ] **Step 5: Commit** `fix: occupancy includes service time reserve`

---

### Task 4: Wire lock and ticks into reservation writes

**Repo:** `bookslot_server`

**Files:**
- Modify: `BookslotReservationService.java`
- Modify: `BookslotReservationServiceTest.java`
- Modify: `ReservationTreatmentSnapshot` already has buffer; snapshot it on create

**Interfaces:**
- Consumes: `BookslotWorkspaceBookingLock`, `BookslotSlotOccupancyRepository`, `BookslotSlotOccupancy`
- Produces: create paths insert ticks then save; cancel/delete delete ticks; snapshot `bufferMinutes`

- [ ] **Step 1: Failing tests** in `BookslotReservationServiceTest`

Inject mocks: `BookslotWorkspaceBookingLock` that runs `body.get()` immediately; `BookslotSlotOccupancyRepository`.

```java
@Test
void requestReservation_snapshotsBufferAndInsertsTicksBeforeSave() {
    // treatment duration 60, buffer 60
    // verify save snapshot bufferMinutes == 60
    // verify occupancyRepository.saveAll called with 8 ticks (120 min)
}

@Test
void requestReservation_duplicateTickIsSlotConflict() {
    when(occupancyRepository.saveAll(any())).thenThrow(new DuplicateKeyException("dup"));
    var ex = assertThrows(ResponseStatusException.class, () -> service.requestReservation(validReq()));
    assertEquals("slot_conflict", ex.getReason());
    verify(reservationRepository, never()).save(any());
}

@Test
void updateStatusCancelled_deletesOccupancyTicks() {
    // existing PENDING reservation
    service.updateStatus(id, CANCELLED);
    verify(occupancyRepository).deleteByReservationId(id);
}

@Test
void delete_deletesOccupancyTicks() {
    service.delete(id);
    verify(occupancyRepository).deleteByReservationId(id);
}
```

Lock: construct service with `new BookslotWorkspaceBookingLock(null)` (process fallback) **or** mock `withLock` as `when(lock.withLock(any(), any())).thenAnswer(inv -> inv.getArgument(1, Supplier.class).get())`.

Update `newService` constructor to pass lock + occupancy repo.

- [ ] **Step 2: Fail**
- [ ] **Step 3: Implement**

Constructor adds `BookslotWorkspaceBookingLock bookingLock`, `BookslotSlotOccupancyRepository occupancyRepository`.

Helper:

```java
private void occupy(String workspaceId, String reservationId, Instant startsAt, int duration, int buffer) {
    List<BookslotSlotOccupancyTick> ticks = new ArrayList<>();
    for (Instant t : BookslotSlotOccupancy.ticks(startsAt, BookslotSlotOccupancy.occupiedMinutes(duration, buffer))) {
        ticks.add(new BookslotSlotOccupancyTick()
                .setId("occ_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16))
                .setWorkspaceId(workspaceId)
                .setSlotStart(t)
                .setReservationId(reservationId));
    }
    if (ticks.isEmpty()) return;
    try {
        occupancyRepository.saveAll(ticks);
    } catch (DuplicateKeyException ex) {
        occupancyRepository.deleteByReservationId(reservationId);
        throw new ResponseStatusException(HttpStatus.CONFLICT, "slot_conflict");
    }
}
```

`requestReservation`: validate consent/phone/workspace/treatment **outside** lock. Inside `bookingLock.withLock(workspaceId, () -> { assertBookable(..., duration, buffer); occupy(...); return reservationRepository.save(...); })`. Notify **after** lock returns.

Same for `createAdminReservation` and `createBusyBlocks` (one lock for the whole weeks loop). Busy blocks: buffer 0.

`updateStatus`: if new status is CANCELLED, `deleteByReservationId`. `delete`: delete ticks then reservation.

Snapshot: `.setBufferMinutes(treatment.getBufferMinutes())`.

`assertBookable` must use treatment buffer on public create.

- [ ] **Step 4: Pass** `-Dtest=BookslotReservationServiceTest,BookslotReservationPolicyTest`
- [ ] **Step 5: Commit** `fix: serialize bookings and persist occupancy ticks`

---

### Task 5: Booking questions, answers, email

**Repo:** `bookslot_server`

**Files:**
- Create: `src/main/java/com/panasiuk/pidkati/model/bookslot/BookingQuestion.java`
- Create: `src/main/java/com/panasiuk/pidkati/model/bookslot/BookingAnswer.java`
- Modify: `BookslotTreatment`, `TreatmentAdminDto`, `TreatmentPublicDto`
- Modify: `BookslotReservation`, `ReservationPublicDto`, `CreateReservationRequestDto`
- Modify: `BookslotReservationService` (+ test)
- Modify: `OwnerCopyTranslationService` (+ test if exists for persistTreatmentSource)
- Modify: `BookslotNewBookingNotifier`, `EmailTemplateService`, `EmailTemplateServiceImpl`, `new-booking.html`, all `email_*.properties`
- Modify: `BookslotNewBookingNotifierTest`
- Modify: `NewBookingI18nPropertiesTest` if it lists keys

**Interfaces:**
- `BookingQuestion { String id; Map<String,String> promptByLocale; boolean required; }`
- `BookingAnswer { String questionId; Map<String,String> promptByLocale; String answer; }`
- Request DTO: `List<BookingAnswerRequest>` with `questionId` + `answer` only
- `generateNewBooking(..., List<BookingAnswer> answers)` — prompt via `localizedTitle(promptByLocale, locale)`, answer raw

Constants: max 5 questions, 200 chars. Errors: `booking_questions_invalid`, `booking_answer_required`, `booking_answer_invalid`, `booking_answer_unknown`, `buffer_invalid`.

- [ ] **Step 1: Failing tests** in `BookslotReservationServiceTest`:

```java
@Test
void requestReservation_requiresRequiredAnswer() { /* treatment has required q, no answers → 400 booking_answer_required */ }

@Test
void requestReservation_snapshotsPromptAndOmitsBlankOptional() { /* one required + one optional blank */ }

@Test
void requestReservation_rejectsUnknownQuestionId() { }

@Test
void requestReservation_rejectsAnswerOver200() { }
```

Notifier test: `generateNewBooking` last arg is a list of two answers; HTML path still works.

Properties test: `newBooking.answersLabel` present in every `email_*.properties`.

- [ ] **Step 2: Fail**
- [ ] **Step 3: Implement**

Sanitize questions on treatment save in `BookslotAdminTreatmentService` or DTO `toEntity`: drop blank prompts, cap 5, cap 200, require ids, `bufferMinutes` clamp 0..720.

`OwnerCopyTranslationService.persistTreatmentSource` / `applyTreatment`: for each question, `addJob(jobs, "bookingQuestion." + id, "booking question prompt", existingPrompt, dtoPrompt, sourceLocale)`. Writer: if `job.id.startsWith("bookingQuestion.")`, set that question's `promptByLocale` to merged. When `sourceLocale == null`, copy questions from dto.

`requestReservation` inside lock after loading treatment:

```java
List<BookingAnswer> answers = snapshotAnswers(treatment.getBookingQuestions(), request.getBookingAnswers());
```

```java
static List<BookingAnswer> snapshotAnswers(List<BookingQuestion> questions, List<BookingAnswer> incoming) {
    if (questions == null || questions.isEmpty()) return List.of();
    Map<String, String> byId = new LinkedHashMap<>();
    if (incoming != null) {
        for (BookingAnswer a : incoming) {
            if (a == null || a.getQuestionId() == null) continue;
            byId.put(a.getQuestionId(), trim(a.getAnswer()));
        }
    }
    List<BookingAnswer> out = new ArrayList<>();
    for (BookingQuestion q : questions) {
        String answer = byId.get(q.getId());
        if (answer != null && answer.length() > 200) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "booking_answer_invalid");
        }
        boolean blank = answer == null || answer.isBlank();
        if (q.isRequired() && blank) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "booking_answer_required");
        }
        if (!blank) {
            out.add(new BookingAnswer()
                    .setQuestionId(q.getId())
                    .setPromptByLocale(q.getPromptByLocale() == null ? Map.of() : new LinkedHashMap<>(q.getPromptByLocale()))
                    .setAnswer(answer.trim()));
        }
    }
    Set<String> known = questions.stream().map(BookingQuestion::getId).collect(Collectors.toSet());
    for (String id : byId.keySet()) {
        if (!known.contains(id)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "booking_answer_unknown");
        }
    }
    return out;
}
```

Email: add `answers` list to Velocity model. Template after Instagram:

```
#if($answers && $answers.size() > 0)
#foreach($a in $answers)
<tr>
  <td style="...">$a.prompt</td>
  <td style="...">$a.answer</td>
</tr>
#end
#end
```

Notifier builds `{prompt, answer}` maps with prompt localized, answer escaped by Velocity default. Add `newBooking.answersLabel` (optional heading) — use the question text as the label (no extra heading required if question text is the left column). Still add `newBooking.answersLabel=Answers` for a small section title row.

English properties: `newBooking.answersLabel=Answers`. Ukrainian: `Відповіді`. Every email locale file.

- [ ] **Step 4: Pass** `-Dtest=BookslotReservationServiceTest,BookslotNewBookingNotifierTest,NewBookingI18nPropertiesTest,OwnerCopyTranslationServiceTest`
- [ ] **Step 5: Commit** `feat: snapshot booking-question answers on reservations`

---

### Task 6: UI types, APIs, i18n

**Repo:** `bookslot_ui`

**Files:**
- Modify: `lib/bookslot/types.ts`
- Modify: `lib/bookslot/treatmentsAdminApi.ts`
- Modify: `lib/bookslot/reservationsApi.ts` + `reservationsApi.test.ts`
- Modify: `lib/bookslot/formatDuration.ts` + test if present, else `formatDuration.test.ts`
- Modify: `lib/i18n/ui-strings.ts` + `ui-strings.test.ts`
- Modify: `lib/i18n/bookslotTranslations.ts` + a small assertion in `bookslotTranslations.test.ts`

**Interfaces:**

```ts
export type BookingQuestionDto = {
  id: string;
  promptByLocale: Record<string, string>;
  required: boolean;
};

export type BookingAnswerDto = {
  questionId: string;
  promptByLocale?: Record<string, string>;
  answer: string;
};
```

`TreatmentPublicDto` / `TreatmentAdminDto`: `bufferMinutes?: number; bookingQuestions?: BookingQuestionDto[]`  
`ReservationPublicDto`: `bookingAnswers?: BookingAnswerDto[]`  
`CreateReservationBody`: `bookingAnswers?: { questionId: string; answer: string }[]`

`combineBufferMinutes(hours, minutes)` → `clamp(0, 12*60, h*60+m)` allowing 0.

- [ ] **Step 1: Failing tests**

`reservationsApi.test.ts`: posts `bookingAnswers`.

`formatDuration.test.ts` (create if missing): `combineBufferMinutes(0, 0) === 0`, `combineBufferMinutes(1, 0) === 60`, `combineDuration` still min 15.

`ui-strings.test.ts`: every locale has `stepBookingQuestions`, `bookingQuestionsRequired`, `bookingQuestionsOptional`, `errBookingAnswerRequired`; uk matches `/детал/iu`; en has "details"; latin locales no Cyrillic.

`bookslotTranslations.test.ts`: every locale has `timeReserve`, `timeReserveHint`, `askBookingQuestions`, `addBookingQuestion`, `bookingQuestionRequired`, `bookingAnswers`; uk hint mentions `13:00` and `15:00`.

- [ ] **Step 2: Fail**
- [ ] **Step 3: Implement copy**

Guest (`ui-strings.ts`) — add to `UiCopy` and every full locale object (`en`, `cs`, `uk`, `ru`, `de`, `fr`, `es`; `pl`/`pt-BR` inherit if spread covers them — **add to pl/pt-BR if they do not inherit these keys**):

| key | en | uk |
|---|---|---|
| stepBookingQuestions | A few details | Ще кілька деталей |
| bookingQuestionsRequired | Required | Обов’язкові |
| bookingQuestionsOptional | Optional | Необов’язкові |
| errBookingAnswerRequired | Please answer the required questions. | Відповіньте на обов’язкові питання. |

Other locales: real translations, not copies of uk. `cs`: "Pár detailů" / "Povinné" / "Volitelné". `de`: "Noch ein paar Angaben". `fr`: "Quelques détails". `es`: "Algunos detalles". `pl`: "Kilka szczegółów". `ru`: "Ещё несколько деталей". `pt-BR`: override from es if needed.

Admin (`bookslotTranslations.ts` `admin` object, all 9 locales):

| key | en | uk |
|---|---|---|
| timeReserve | Time reserve | Резерв часу |
| timeReserveHint | Blocks time after the visit so you can travel. A 1 hour shoot at 13:00 with a 1 hour reserve occupies 13:00–15:00. | Блокує час після візиту. Зйомка 1 год о 13:00 з резервом 1 год займає 13:00–15:00. |
| askBookingQuestions | Ask questions before booking | Питання перед бронью |
| askBookingQuestionsHint | The guest answers after picking a time. | Гість відповість після вибору години. |
| addBookingQuestion | Add question | Додати питання |
| bookingQuestionRequired | Required | Обов’язкове |
| bookingQuestionPrompt | Question | Питання |
| bookingAnswers | Answers | Відповіді |

- [ ] **Step 4: Pass** `npx vitest run lib/bookslot/reservationsApi.test.ts lib/i18n/ui-strings.test.ts lib/i18n/bookslotTranslations.test.ts lib/bookslot/formatDuration.test.ts`
- [ ] **Step 5: Commit** `feat: add booking-question types and copy`

---

### Task 7: Admin service editor

**Repo:** `bookslot_ui`

**Files:**
- Modify: `app/admin/services/page.tsx`
- Optionally small helper `lib/bookslot/bookingQuestions.ts` for normalize/id if the page would balloon — only if editor logic is >40 lines. Prefer a helper `newBookingQuestion(): BookingQuestionDto` and `sanitizeBookingQuestions`.

**Interfaces:**
- Consumes: Task 6 types + `combineBufferMinutes`
- Form adds `bufferHours`, `bufferMinutes`, `askQuestions`, `bookingQuestions`

- [ ] **Step 1: Failing test** `lib/bookslot/bookingQuestions.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { newBookingQuestion, sanitizeBookingQuestions } from "./bookingQuestions";

describe("sanitizeBookingQuestions", () => {
  it("drops blank prompts and caps at 5", () => {
    const q = { ...newBookingQuestion(), promptByLocale: { uk: "  Локація  " }, required: true };
    const blank = { ...newBookingQuestion(), promptByLocale: { uk: "  " }, required: true };
    const extra = Array.from({ length: 6 }, (_, i) => ({
      ...newBookingQuestion(),
      promptByLocale: { uk: `Q${i}` },
      required: i === 0,
    }));
    expect(sanitizeBookingQuestions([q, blank], "uk")).toEqual([
      expect.objectContaining({ promptByLocale: { uk: "Локація" }, required: true }),
    ]);
    expect(sanitizeBookingQuestions(extra, "uk")).toHaveLength(5);
  });

  it("caps prompt at 200", () => {
    const q = { ...newBookingQuestion(), promptByLocale: { uk: "x".repeat(201) }, required: true };
    expect(sanitizeBookingQuestions([q], "uk")[0].promptByLocale.uk).toHaveLength(200);
  });
});
```

- [ ] **Step 2: Fail**
- [ ] **Step 3: Implement helper + page**

`bookingQuestions.ts`:

```ts
import type { BookingQuestionDto } from "./types";

export function newBookingQuestion(): BookingQuestionDto {
  return {
    id: "q_" + crypto.randomUUID().replace(/-/g, "").slice(0, 10),
    promptByLocale: {},
    required: true,
  };
}

export function sanitizeBookingQuestions(
  questions: BookingQuestionDto[],
  sourceLocale: string,
): BookingQuestionDto[] {
  const out: BookingQuestionDto[] = [];
  for (const q of questions) {
    const prompt = (q.promptByLocale?.[sourceLocale] ?? "").trim().slice(0, 200);
    if (!prompt) continue;
    out.push({
      id: q.id,
      required: Boolean(q.required),
      promptByLocale: { ...q.promptByLocale, [sourceLocale]: prompt },
    });
    if (out.length === 5) break;
  }
  return out;
}
```

On `app/admin/services/page.tsx`:

- Extend `EMPTY_FORM` with `bufferHours: "0"`, `bufferMinutes: "0"`, `askQuestions: false`.
- State `bookingQuestions: BookingQuestionDto[]`.
- After duration grid: buffer hours/minutes + `t.admin.timeReserve` / `timeReserveHint`.
- Before photos: `CheckboxField` `askBookingQuestions`. If on, list rows (prompt bound to `promptByLocale[locale]`, required checkbox, remove). Add button disabled at 5.
- Load item: split `bufferMinutes`; `askQuestions = (bookingQuestions?.length ?? 0) > 0`.
- Save: `bufferMinutes: combineBufferMinutes(...)`, `bookingQuestions: form.askQuestions ? sanitizeBookingQuestions(bookingQuestions, locale) : []`.
- `CopyTranslationsEditor`: append fields for each question `field: \`bookingQuestion.${id}\``, `mapKey: \`bookingQuestion.${id}\``, `translateRole: "booking question prompt"`. On save, fold those maps back into each question's `promptByLocale` (merge with existing). `sourceValuesByField` includes current prompt.

- [ ] **Step 4: Pass** `npx vitest run lib/bookslot/bookingQuestions.test.ts`
- [ ] **Step 5: Commit** `feat: configure time reserve and booking questions on a service`

---

### Task 8: Guest questions step + calendar answers

**Repo:** `bookslot_ui`

**Files:**
- Modify: `components/salon/booking/BookingSheet.tsx`
- Modify: `app/salon/salon.css` (questions step scroll/footer like contact)
- Modify: `components/admin/CalendarEventDialog.tsx`
- Create: `lib/bookslot/bookingAnswers.ts` + test (required check, omit blank optional, cap 200)
- Modify: `lib/bookslot/reservationsApi.ts` already posts answers from Task 6

**Interfaces:**
- Step id `"questions"` between time and contact when `selected.bookingQuestions?.length`
- `advanceToContact` becomes `advanceAfterTime`: if questions, step `"questions"`, else `"contact"`
- Contact back: questions if present else time
- Questions footer Continue → contact; disabled until required filled

- [ ] **Step 1: Failing tests** `lib/bookslot/bookingAnswers.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { requiredQuestionsMissing, payloadAnswers, sortQuestionsForGuest } from "./bookingAnswers";
import type { BookingQuestionDto } from "./types";

const qs: BookingQuestionDto[] = [
  { id: "q2", required: false, promptByLocale: { uk: "Нотатка" } },
  { id: "q1", required: true, promptByLocale: { uk: "Локація" } },
];

describe("bookingAnswers", () => {
  it("sorts required first preserving order within groups", () => {
    expect(sortQuestionsForGuest(qs).map((q) => q.id)).toEqual(["q1", "q2"]);
  });

  it("blocks continue when required blank", () => {
    expect(requiredQuestionsMissing(qs, { q1: "  " })).toBe(true);
    expect(requiredQuestionsMissing(qs, { q1: "Студія" })).toBe(false);
  });

  it("omits blank optional and caps 200", () => {
    expect(payloadAnswers(qs, { q1: "Студія", q2: "  " })).toEqual([{ questionId: "q1", answer: "Студія" }]);
    expect(payloadAnswers(qs, { q1: "x".repeat(201) })[0].answer).toHaveLength(200);
  });
});
```

- [ ] **Step 2: Fail**
- [ ] **Step 3: Implement helper + BookingSheet + dialog + CSS**

`BookingSheet`:
- `type Step = "service" | "date" | "time" | "questions" | "contact" | "done"`
- `answers` state `Record<string, string>`
- `steps` array inserts `{ id: "questions", label: copy.stepBookingQuestions }` when questions exist
- After time pick: `setStep(hasQuestions ? "questions" : "contact")`
- Questions UI: `BookingDateCard` compact + grouped textareas (`copy.bookingQuestionsRequired` / `Optional`)
- Footer when `step === "questions"`: Back → time; Continue disabled if `requiredQuestionsMissing`; on click `setStep("contact")`
- Contact Back → questions if any
- `submitReservation` sends `payloadAnswers`
- Reset answers on service change
- `booking-sheet--contact` class also when questions (same footer/scroll). Add `booking-step-questions` CSS mirroring contact.

`CalendarEventDialog`: after language, if `event.bookingAnswers?.length`, heading `t.admin.bookingAnswers`, each `Detail` with `pickOwnerText(promptByLocale)` and `answer`.

- [ ] **Step 4: Pass** `npx vitest run lib/bookslot/bookingAnswers.test.ts lib/bookslot/reservationsApi.test.ts lib/i18n/ui-strings.test.ts`
- [ ] **Step 5: Commit** `feat: collect booking answers after the time step`

---

## Notes for implementers

- Server tests: always IntelliJ Maven binary, `-o` first, retry without `-o` if deps missing. `required_permissions: ["all"]` if Mockito/network fails.
- Do not restart sushiboss. This is bookslot. After server Java changes, if a bookslot Spring process is running on its usual port, recompile only; do not hunt port 9999 unless this repo’s README says to.
- Instagram and other uncommitted main-branch work is **out of scope**. Do not revert or restage it.
- `replace()` in `BookslotAdminTreatmentService` must copy `bookingQuestions` (with merged prompt maps) from `existing` after `persistTreatmentSource`, same as titles.
