# Hourly duration one-tap Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Subagents MUST use superpowers:test-driven-development (failing test first).

**Goal:** Guest taps a duration row to select it and go to the date step; no Next button; compact rows; overflow peek + fade only when the list actually scrolls.

**Architecture:** Pure helpers own fetch/advance/overflow decisions. `BookingSheet` calls them and renders compact duration rows with an internal scroll region.

**Tech Stack:** Next.js App Router, vitest (`npx vitest run`), CSS in `app/salon/salon.css`.

**Spec:** `docs/superpowers/specs/2026-12-20-hourly-duration-one-tap-design.md`

## Global Constraints

- Repo: `/Users/s4mdeveloper/git/bookslot_ui` only. No `bookslot_server` changes.
- TDD: failing test first. Commit only files listed in the task. Never `git add -A`. Do not stage unrelated dirty files (studio profile, deploy docs, etc.).
- Duration step has **no** `Next` button.
- Tap a duration → `afterDurationPick` → step `date`. Same row tap still advances.
- First visit / hourly `initialTreatmentId`: `durationMinutes` is `null`; no row selected.
- `shouldFetchHourlyAvailability`: fixed → true; hourly + null → false; hourly + minutes → true.
- Compact single-column rows (padding `0.65rem 0.9rem`). Chevron like service rows.
- Overflow: `durationListOverflows(scrollHeight, clientHeight)` is `scrollHeight > clientHeight + 1`. Peek once per visit to the duration step; skip peek when `prefers-reduced-motion: reduce`. Fade only when overflowing.
- Copy stays existing `ui-strings` keys. Do not add new locales/strings unless a test forces it (none should).
- Work on branch `feat/hourly-duration-one-tap` if it exists; otherwise create it from current HEAD without touching unrelated files.

---

## File map

| File | Role |
|---|---|
| `lib/bookslot/hourlyBookingFlow.ts` | `shouldFetchHourlyAvailability`, `afterDurationPick` |
| `lib/bookslot/hourlyBookingFlow.test.ts` | Behavior tests |
| `lib/bookslot/durationListOverflow.ts` | `durationListOverflows` |
| `lib/bookslot/durationListOverflow.test.ts` | Overflow slack tests |
| `components/salon/booking/BookingSheet.tsx` | Wire helpers, duration UI, peek |
| `app/salon/salon.css` | Compact pick, list overflow, peek, fade |

---

### Task 1: Duration flow helpers

**Files:**
- Create: `lib/bookslot/hourlyBookingFlow.ts`
- Create: `lib/bookslot/hourlyBookingFlow.test.ts`
- Create: `lib/bookslot/durationListOverflow.ts`
- Create: `lib/bookslot/durationListOverflow.test.ts`

**Interfaces:**
- Consumes: nothing from later tasks
- Produces:

```ts
export function shouldFetchHourlyAvailability(
  isHourly: boolean,
  durationMinutes: number | null,
): boolean;

export function afterDurationPick(
  pickedMinutes: number,
  previousMinutes: number | null,
): {
  durationMinutes: number;
  nextStep: "date";
  clearSlots: boolean;
};

export function durationListOverflows(scrollHeight: number, clientHeight: number): boolean;
```

- [ ] **Step 1: Write the failing tests**

```ts
// lib/bookslot/hourlyBookingFlow.test.ts
import { describe, expect, it } from "vitest";
import { afterDurationPick, shouldFetchHourlyAvailability } from "./hourlyBookingFlow";

describe("shouldFetchHourlyAvailability", () => {
  it("is true for fixed services", () => {
    expect(shouldFetchHourlyAvailability(false, null)).toBe(true);
    expect(shouldFetchHourlyAvailability(false, 60)).toBe(true);
  });

  it("is false for hourly until a duration is chosen", () => {
    expect(shouldFetchHourlyAvailability(true, null)).toBe(false);
  });

  it("is true for hourly once a duration is chosen", () => {
    expect(shouldFetchHourlyAvailability(true, 90)).toBe(true);
  });
});

describe("afterDurationPick", () => {
  it("always advances to date and stores the picked minutes", () => {
    expect(afterDurationPick(120, null)).toEqual({
      durationMinutes: 120,
      nextStep: "date",
      clearSlots: true,
    });
  });

  it("clears slots when the length changes", () => {
    expect(afterDurationPick(90, 60).clearSlots).toBe(true);
  });

  it("does not clear slots when the same length is tapped again", () => {
    expect(afterDurationPick(90, 90)).toEqual({
      durationMinutes: 90,
      nextStep: "date",
      clearSlots: false,
    });
  });
});
```

```ts
// lib/bookslot/durationListOverflow.test.ts
import { describe, expect, it } from "vitest";
import { durationListOverflows } from "./durationListOverflow";

describe("durationListOverflows", () => {
  it("is false when content fits", () => {
    expect(durationListOverflows(400, 400)).toBe(false);
    expect(durationListOverflows(400, 401)).toBe(false);
  });

  it("is false within 1px slack", () => {
    expect(durationListOverflows(401, 400)).toBe(false);
  });

  it("is true when content is taller than the viewport plus slack", () => {
    expect(durationListOverflows(402, 400)).toBe(true);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run lib/bookslot/hourlyBookingFlow.test.ts lib/bookslot/durationListOverflow.test.ts`
Expected: FAIL because the modules do not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
// lib/bookslot/hourlyBookingFlow.ts
export function shouldFetchHourlyAvailability(
  isHourly: boolean,
  durationMinutes: number | null,
): boolean {
  if (!isHourly) return true;
  return durationMinutes != null;
}

export function afterDurationPick(
  pickedMinutes: number,
  previousMinutes: number | null,
): {
  durationMinutes: number;
  nextStep: "date";
  clearSlots: boolean;
} {
  return {
    durationMinutes: pickedMinutes,
    nextStep: "date",
    clearSlots: previousMinutes !== pickedMinutes,
  };
}
```

```ts
// lib/bookslot/durationListOverflow.ts
export function durationListOverflows(scrollHeight: number, clientHeight: number): boolean {
  return scrollHeight > clientHeight + 1;
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run lib/bookslot/hourlyBookingFlow.test.ts lib/bookslot/durationListOverflow.test.ts`
Expected: PASS (6 tests).

- [ ] **Step 5: Commit**

```bash
git add lib/bookslot/hourlyBookingFlow.ts lib/bookslot/hourlyBookingFlow.test.ts lib/bookslot/durationListOverflow.ts lib/bookslot/durationListOverflow.test.ts
git commit -m "$(cat <<'EOF'
Add hourly duration tap and overflow helpers.

EOF
)"
```

---

### Task 2: Duration step UI — compact, one-tap, overflow peek

**Files:**
- Modify: `components/salon/booking/BookingSheet.tsx`
- Modify: `app/salon/salon.css`

**Interfaces:**
- Consumes: `shouldFetchHourlyAvailability`, `afterDurationPick` from `lib/bookslot/hourlyBookingFlow.ts`; `durationListOverflows` from `lib/bookslot/durationListOverflow.ts`
- Produces: duration step with class `booking-duration-step`; list `booking-duration-list`; wrap `booking-duration-list-wrap`; fade `booking-duration-list-fade`; compact row class `booking-duration-pick`

- [ ] **Step 1: Write a failing test for wiring decisions that BookingSheet must honor**

Do **not** mount `BookingSheet`. Extend `lib/bookslot/hourlyBookingFlow.test.ts` with the initial-state rule used by the sheet:

```ts
it("starts hourly bookings with no duration chosen", () => {
  const initialHourlyDuration: number | null = null;
  expect(shouldFetchHourlyAvailability(true, initialHourlyDuration)).toBe(false);
});
```

Run: `npx vitest run lib/bookslot/hourlyBookingFlow.test.ts`
Expected: FAIL if you add an assertion that is not yet true in the helper (this assertion already passes — that is OK). Then implement the sheet so it uses `null` as the hourly initial duration. The RED for UI is verified by grepping the current sheet: `setDurationMinutes(hourly && pricing ? hourlyMinMax(pricing).min : null)` and a `copy.next` button in `durationStep`. After this task those must be gone.

Because CSS/JSX cannot be unit-tested in this repo's vitest setup without a component harness, the failing-test step for this task is:

1. Add the initial-state test above (keep it).
2. Confirm current `BookingSheet.tsx` still contains `copy.next` inside `durationStep` and still defaults hourly duration to min — that is the RED baseline you will delete.

- [ ] **Step 2: Wire BookingSheet**

Imports (add next to existing `treatmentPricing` import):

```ts
import { afterDurationPick, shouldFetchHourlyAvailability } from "@/lib/bookslot/hourlyBookingFlow";
import { durationListOverflows } from "@/lib/bookslot/durationListOverflow";
```

Initial hourly duration — replace the `useState` initializer:

```ts
  const [durationMinutes, setDurationMinutes] = useState<number | null>(null);
```

(Do not default to `hourlyMinMax().min` for `initialHourly`.)

`pickService` hourly branch: `setDurationMinutes(null)` instead of min.

`pickDuration`:

```ts
  const pickDuration = (minutes: number) => {
    const result = afterDurationPick(minutes, durationMinutes);
    if (result.clearSlots) {
      setDate("");
      setSlot(null);
      setSlotsByDate({});
      setSlotsLoading(true);
    }
    setDurationMinutes(result.durationMinutes);
    setError(null);
    setStep(result.nextStep);
  };
```

Top of `refreshSlots` after `if (!treatmentId) return null;`:

```ts
      if (!shouldFetchHourlyAvailability(selectedHourly, durationMinutes)) {
        if (!opts?.silent) setSlotsLoading(false);
        return null;
      }
```

Replace `durationStep` with:

```tsx
  const durationListRef = useRef<HTMLUListElement>(null);
  const [durationListCanScroll, setDurationListCanScroll] = useState(false);
  const [durationPeek, setDurationPeek] = useState(false);
  const durationPeekPlayedRef = useRef(false);

  useEffect(() => {
    if (step !== "duration") {
      durationPeekPlayedRef.current = false;
      setDurationPeek(false);
      setDurationListCanScroll(false);
      return;
    }
    const el = durationListRef.current;
    if (!el) return;
    const measure = () => {
      const overflows = durationListOverflows(el.scrollHeight, el.clientHeight);
      setDurationListCanScroll(overflows);
      if (overflows && !durationPeekPlayedRef.current) {
        durationPeekPlayedRef.current = true;
        setDurationPeek(true);
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [step, selectedPricing]);

  const durationStep =
    step === "duration" && selected && selectedPricing ? (
      <div className="booking-duration-step">
        <button
          type="button"
          className="booking-step-back focus-ring"
          onClick={() => {
            setStep("service");
            setDate("");
            setSlot(null);
          }}
        >
          ← {copy.changeService}
        </button>
        <p className="text-sm font-semibold">{copy.durationHoursNeeded}</p>
        <div className="booking-duration-list-wrap">
          <ul
            ref={durationListRef}
            className={`booking-duration-list${durationPeek ? " is-peeking" : ""}`}
            tabIndex={durationListCanScroll ? 0 : undefined}
            onScroll={() => setDurationPeek(false)}
            onAnimationEnd={() => setDurationPeek(false)}
          >
            {hourlyDurationOptions(hourlyMinMax(selectedPricing).min, hourlyMinMax(selectedPricing).max).map((minutes) => {
              const currency = resolveDisplayCurrency(defaultCurrency, selected.currency);
              const quote = formatMinorUnits(quoteTreatmentMinorUnits(selectedPricing, minutes), currency, intl);
              const selectedOption = durationMinutes === minutes;
              return (
                <li key={minutes}>
                  <button
                    type="button"
                    className={`salon-service-pick booking-service-pick booking-duration-pick focus-ring w-full${
                      selectedOption ? " is-selected" : ""
                    }`}
                    aria-pressed={selectedOption}
                    onClick={() => pickDuration(minutes)}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-snug">
                        {formatDurationForLocale(minutes, locale)}
                      </span>
                      <span className="mt-1 block text-sm text-muted-foreground">{quote}</span>
                    </span>
                    <span className="booking-service-pick-chevron" aria-hidden>
                      <ChevronRight className="size-4" strokeWidth={2.25} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {durationListCanScroll ? <div className="booking-duration-list-fade" aria-hidden /> : null}
        </div>
      </div>
    ) : null;
```

Hooks (`durationListRef`, overflow state, the measure effect) must sit with the other hooks, **not** after conditional returns. Place them next to `datePickPendingRef`.

Remove the duration-step `btn-primary` / `{copy.next}` block entirely.

- [ ] **Step 3: CSS**

Add after `.booking-service-pick:hover .booking-service-pick-chevron` in `app/salon/salon.css`:

```css
.booking-duration-pick {
  padding: 0.65rem 0.9rem;
}

.booking-duration-step {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-height: 0;
  flex: 1 1 auto;
}

.booking-duration-list-wrap {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
}

.booking-duration-list {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  max-height: 100%;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding-bottom: 0.25rem;
}

.booking-duration-list.is-peeking {
  animation: booking-duration-list-peek 0.7s ease-out 1;
}

.booking-duration-list-fade {
  pointer-events: none;
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 2.25rem;
  background: linear-gradient(to bottom, transparent, var(--surface-strong));
}

@keyframes booking-duration-list-peek {
  0% {
    transform: translateY(0);
  }
  35% {
    transform: translateY(-12px);
  }
  100% {
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .booking-duration-list.is-peeking {
    animation: none;
  }
}
```

Add `booking-duration-step` to the existing `:has()` group around `.booking-sheet-body:has(.booking-time-step)`:

```css
.booking-sheet-body:has(.booking-time-step),
.booking-sheet-body:has(.booking-duration-step),
.booking-sheet-body:has(.booking-step-contact),
.booking-sheet-body:has(.booking-step-questions) {
  padding-top: 0.75rem;
  padding-bottom: 0.85rem;
}
```

Also make the sheet body fill remaining height when the duration step is showing. Next to `.salon-dialog[open] .booking-sheet-body` (inside the mobile dialog block if one exists) ensure:

```css
.booking-sheet-body:has(.booking-duration-step) {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
```

If `.salon-dialog[open] .booking-sheet-body` already sets `flex: 1; min-height: 0; overflow-y: auto`, keep that and still add `display: flex; flex-direction: column` for `:has(.booking-duration-step)` so the list, not the whole sheet, is the scrollport.

- [ ] **Step 4: Verify**

Run: `npx vitest run lib/bookslot/hourlyBookingFlow.test.ts lib/bookslot/durationListOverflow.test.ts`
Expected: PASS.

Grep `BookingSheet.tsx`: duration step must not contain `copy.next`. Hourly initial duration must be `null`. `pickDuration` must call `afterDurationPick`. `refreshSlots` must call `shouldFetchHourlyAvailability`.

- [ ] **Step 5: Commit**

```bash
git add components/salon/booking/BookingSheet.tsx app/salon/salon.css lib/bookslot/hourlyBookingFlow.test.ts
git commit -m "$(cat <<'EOF'
Advance hourly booking on duration tap.

EOF
)"
```

Only stage `hourlyBookingFlow.test.ts` if Task 2 added the initial-state test there.
