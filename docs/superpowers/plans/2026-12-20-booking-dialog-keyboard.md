# Booking Dialog Keyboard Stability Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stop the phone booking dialog from jittering when the keyboard opens and from crawling back to center when it closes.

**Architecture:** Extract visual-viewport math into a pure function with keyboard hysteresis (top-align while the keyboard inset is present, snap to center only when it is gone). The existing phone-only hook applies that frame. CSS removes layout conflicts and transitions that interpolate the card toward center.

**Tech Stack:** TypeScript, Vitest, React (`useBookingDialogViewport`), `app/salon/salon.css`.

## Global Constraints

- Worktree: `/Users/s4mdeveloper/git/bookslot_ui/.worktrees/fix-booking-dialog-keyboard` on branch `fix/booking-dialog-keyboard`.
- Phone media query remains `(max-width: 767.98px)`.
- Keyboard open threshold is `24` px; close threshold is `16` px (hysteresis).
- Overlay still tracks `visualViewport` geometry so the keyboard cannot cover fields.
- While `keyboardOpen` is true the sheet is `align-items: flex-start`; when false it is `align-items: center`.
- No CSS transition on dialog `top`, `left`, `width`, `height`, `align-items`, or sheet `transform`/`margin`/`top`.
- `window.scrollTo` must not run in response to `visualViewport` `scroll`.
- Desktop/tablet booking dialog must not change.
- Follow TDD: failing Vitest first, then implementation.
- Model for all subagents: `cursor-grok-4.6-medium`.
- Commit after each task.

---

### Task 1: Pure booking dialog viewport frame

**Files:**
- Create: `lib/bookslot/bookingDialogViewport.ts`
- Create: `lib/bookslot/bookingDialogViewport.test.ts`

**Interfaces:**
- Consumes: none
- Produces:
  - `KEYBOARD_OPEN_PX = 24`
  - `KEYBOARD_CLOSE_PX = 16`
  - `BookingDialogViewportInput` with `layoutWidth`, `layoutHeight`, `visualOffsetTop`, `visualOffsetLeft`, `visualWidth`, `visualHeight`, `keyboardWasOpen`
  - `BookingDialogViewportFrame` with `top`, `left`, `width`, `height`, `keyboardOpen`
  - `keyboardInsetPx(layoutHeight, visualHeight, visualOffsetTop): number`
  - `bookingDialogViewportFrame(input): BookingDialogViewportFrame`
  - `shouldResetDocumentScroll(scrollX, scrollY): boolean`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import {
  KEYBOARD_CLOSE_PX,
  KEYBOARD_OPEN_PX,
  bookingDialogViewportFrame,
  keyboardInsetPx,
  shouldResetDocumentScroll,
} from "./bookingDialogViewport";

const rest = {
  layoutWidth: 390,
  layoutHeight: 844,
  visualOffsetTop: 0,
  visualOffsetLeft: 0,
  visualWidth: 390,
  visualHeight: 844,
  keyboardWasOpen: false,
};

describe("keyboardInsetPx", () => {
  it("is zero when visual viewport fills the layout viewport", () => {
    expect(keyboardInsetPx(844, 844, 0)).toBe(0);
  });

  it("uses layout height minus visual height minus offsetTop", () => {
    expect(keyboardInsetPx(844, 500, 0)).toBe(344);
    expect(keyboardInsetPx(844, 500, 40)).toBe(304);
  });

  it("never goes negative", () => {
    expect(keyboardInsetPx(500, 844, 0)).toBe(0);
  });
});

describe("bookingDialogViewportFrame", () => {
  it("pins the overlay to rounded visual viewport geometry with keyboard closed", () => {
    const frame = bookingDialogViewportFrame({
      ...rest,
      visualOffsetTop: 0.4,
      visualWidth: 389.6,
      visualHeight: 843.7,
    });
    expect(frame).toEqual({
      top: 0,
      left: 0,
      width: 390,
      height: 844,
      keyboardOpen: false,
    });
  });

  it("opens keyboard mode once inset exceeds KEYBOARD_OPEN_PX", () => {
    const closed = bookingDialogViewportFrame({
      ...rest,
      visualHeight: rest.layoutHeight - KEYBOARD_OPEN_PX,
      keyboardWasOpen: false,
    });
    expect(closed.keyboardOpen).toBe(false);

    const open = bookingDialogViewportFrame({
      ...rest,
      visualHeight: rest.layoutHeight - KEYBOARD_OPEN_PX - 1,
      keyboardWasOpen: false,
    });
    expect(open.keyboardOpen).toBe(true);
    expect(open.height).toBe(rest.layoutHeight - KEYBOARD_OPEN_PX - 1);
  });

  it("keeps keyboard mode until inset drops to KEYBOARD_CLOSE_PX", () => {
    const stillOpen = bookingDialogViewportFrame({
      ...rest,
      visualHeight: rest.layoutHeight - KEYBOARD_CLOSE_PX - 1,
      keyboardWasOpen: true,
    });
    expect(stillOpen.keyboardOpen).toBe(true);

    const closed = bookingDialogViewportFrame({
      ...rest,
      visualHeight: rest.layoutHeight - KEYBOARD_CLOSE_PX,
      keyboardWasOpen: true,
    });
    expect(closed.keyboardOpen).toBe(false);
  });
});

describe("shouldResetDocumentScroll", () => {
  it("is true only when the document itself is offset", () => {
    expect(shouldResetDocumentScroll(0, 0)).toBe(false);
    expect(shouldResetDocumentScroll(0, 12)).toBe(true);
    expect(shouldResetDocumentScroll(-3, 0)).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run lib/bookslot/bookingDialogViewport.test.ts`

Expected: FAIL because `lib/bookslot/bookingDialogViewport.ts` does not exist.

- [ ] **Step 3: Write minimal implementation**

```ts
export const KEYBOARD_OPEN_PX = 24;
export const KEYBOARD_CLOSE_PX = 16;

export type BookingDialogViewportInput = {
  layoutWidth: number;
  layoutHeight: number;
  visualOffsetTop: number;
  visualOffsetLeft: number;
  visualWidth: number;
  visualHeight: number;
  keyboardWasOpen: boolean;
};

export type BookingDialogViewportFrame = {
  top: number;
  left: number;
  width: number;
  height: number;
  keyboardOpen: boolean;
};

export function keyboardInsetPx(
  layoutHeight: number,
  visualHeight: number,
  visualOffsetTop: number,
): number {
  return Math.max(0, layoutHeight - visualHeight - visualOffsetTop);
}

export function bookingDialogViewportFrame(
  input: BookingDialogViewportInput,
): BookingDialogViewportFrame {
  const top = Math.round(input.visualOffsetTop);
  const left = Math.round(input.visualOffsetLeft);
  const width = Math.round(input.visualWidth);
  const height = Math.round(input.visualHeight);
  const inset = keyboardInsetPx(input.layoutHeight, input.visualHeight, input.visualOffsetTop);
  const keyboardOpen = input.keyboardWasOpen
    ? inset > KEYBOARD_CLOSE_PX
    : inset > KEYBOARD_OPEN_PX;
  return { top, left, width, height, keyboardOpen };
}

export function shouldResetDocumentScroll(scrollX: number, scrollY: number): boolean {
  return scrollX !== 0 || scrollY !== 0;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run lib/bookslot/bookingDialogViewport.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add lib/bookslot/bookingDialogViewport.ts lib/bookslot/bookingDialogViewport.test.ts
git commit -m "$(cat <<'EOF'
fix: stabilize booking dialog viewport math for the mobile keyboard

EOF
)"
```

---

### Task 2: Apply the frame in the hook and CSS

**Files:**
- Modify: `components/salon/booking/useBookingDialogViewport.ts`
- Modify: `app/salon/salon.css` (phone `.salon-dialog[open]` block)
- Modify: `components/salon/SalonBookingMount.tsx` (dialog className: drop `open:inset-0` so CSS owns overlay geometry)

**Interfaces:**
- Consumes: `bookingDialogViewportFrame`, `shouldResetDocumentScroll` from `lib/bookslot/bookingDialogViewport.ts`
- Produces: hook still `useBookingDialogViewport(dialogRef, isOpen)`; CSS class `salon-dialog--keyboard` still means top-aligned compact sheet

- [ ] **Step 1: Write a failing test that the hook module re-exports the frame helpers used by CSS contract**

Keep the existing Task 1 tests as the behavior spec. Add this assertion file if the hook still inlines keyboard `80` or `window.scrollTo` on every sync — grep after implementation. Do not add a jsdom hook test unless one already exists.

Instead, extend `lib/bookslot/bookingDialogViewport.test.ts` with the close-animation case the CSS relies on:

```ts
  it("stays top-aligned (keyboardOpen) while the keyboard inset is still closing past the open threshold", () => {
    const midClose = bookingDialogViewportFrame({
      layoutWidth: 390,
      layoutHeight: 844,
      visualOffsetTop: 0,
      visualOffsetLeft: 0,
      visualWidth: 390,
      visualHeight: 844 - 40,
      keyboardWasOpen: true,
    });
    expect(midClose.keyboardOpen).toBe(true);
  });
```

If that test already exists from Task 1 hysteresis, skip adding a duplicate and go to implementation. The Task 1 close case already covers `KEYBOARD_CLOSE_PX + 1`. This extra `40px` case documents the crawl window (`80px` old threshold vs `24/16`).

- [ ] **Step 2: Run the test**

Run: `npx vitest run lib/bookslot/bookingDialogViewport.test.ts`

Expected: PASS (logic already in Task 1). Then implement hook/CSS (the production wiring has no unit test file today; do not invent a jsdom suite).

- [ ] **Step 3: Rewrite `applyVisualViewport` to use the pure frame**

Replace the body of `components/salon/booking/useBookingDialogViewport.ts` so:

```ts
"use client";

import { useEffect, type RefObject } from "react";
import {
  bookingDialogViewportFrame,
  shouldResetDocumentScroll,
} from "@/lib/bookslot/bookingDialogViewport";

const PHONE_MQ = "(max-width: 767.98px)";

function applyVisualViewport(dialog: HTMLDialogElement) {
  const vv = window.visualViewport;
  const frame = bookingDialogViewportFrame({
    layoutWidth: window.innerWidth,
    layoutHeight: window.innerHeight,
    visualOffsetTop: vv?.offsetTop ?? 0,
    visualOffsetLeft: vv?.offsetLeft ?? 0,
    visualWidth: vv?.width ?? window.innerWidth,
    visualHeight: vv?.height ?? window.innerHeight,
    keyboardWasOpen: dialog.classList.contains("salon-dialog--keyboard"),
  });
  const next = `${frame.top}|${frame.left}|${frame.width}|${frame.height}|${frame.keyboardOpen ? 1 : 0}`;

  if (dialog.dataset.vv !== next) {
    dialog.dataset.vv = next;
    dialog.style.setProperty("--vv-top", `${frame.top}px`);
    dialog.style.setProperty("--vv-left", `${frame.left}px`);
    dialog.style.setProperty("--vv-width", `${frame.width}px`);
    dialog.style.setProperty("--vv-height", `${frame.height}px`);
    dialog.classList.toggle("salon-dialog--keyboard", frame.keyboardOpen);
  }

  if (shouldResetDocumentScroll(window.scrollX, window.scrollY)) {
    window.scrollTo(0, 0);
  }
}
```

Keep `useBookingDialogViewport` effect, rAF coalescing, overflow lock, and `scrollBookingFieldIntoView` as they are today (same listeners). Do **not** add a visualViewport-only scrollTo.

- [ ] **Step 4: CSS — no crawl, no over-constrained inset**

In `app/salon/salon.css` inside `@media (max-width: 767.98px)` for `.salon-dialog[open]`, set:

```css
@media (max-width: 767.98px) {
  .salon-dialog[open] {
    position: fixed;
    inset: auto;
    top: var(--vv-top, 0px);
    right: auto;
    bottom: auto;
    left: var(--vv-left, 0px);
    width: var(--vv-width, 100%);
    height: var(--vv-height, 100%);
    max-width: none;
    max-height: none;
    margin: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.85rem;
    overflow: hidden;
    overscroll-behavior: none;
    transition: none;
  }

  .salon-dialog[open] .booking-sheet {
    transition: none;
  }

  .salon-dialog[open].salon-dialog--keyboard {
    align-items: flex-start;
    padding-top: 0.4rem;
    padding-bottom: 0.4rem;
  }
}
```

Keep the existing compact-header rules under `.salon-dialog--keyboard`. Do not add transitions to `align-items`.

- [ ] **Step 5: Drop Tailwind `open:inset-0` on the dialog**

In `components/salon/SalonBookingMount.tsx` change the dialog `className` from:

`className="salon-dialog z-[100] m-0 h-full max-h-full w-full max-w-none border-0 bg-transparent p-0 open:fixed open:inset-0 open:flex open:items-center open:justify-center open:md:p-6"`

to:

`className="salon-dialog z-[100] m-0 h-full max-h-full w-full max-w-none border-0 bg-transparent p-0 open:fixed open:flex open:items-center open:justify-center open:md:inset-0 open:md:p-6"`

Phone overlay geometry is CSS `--vv-*` only. Desktop keeps `open:md:inset-0`.

- [ ] **Step 6: Run tests**

Run: `npx vitest run lib/bookslot/bookingDialogViewport.test.ts`

Expected: PASS

Grep the hook: it must not contain `KEYBOARD_PX` or `80`. It must import `bookingDialogViewportFrame`.

- [ ] **Step 7: Commit**

```bash
git add components/salon/booking/useBookingDialogViewport.ts app/salon/salon.css components/salon/SalonBookingMount.tsx lib/bookslot/bookingDialogViewport.test.ts
git commit -m "$(cat <<'EOF'
fix: stop the phone booking dialog from jittering with the keyboard

EOF
)"
```

---
