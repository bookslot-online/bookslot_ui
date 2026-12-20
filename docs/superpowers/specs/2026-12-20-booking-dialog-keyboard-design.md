# Booking dialog mobile keyboard — design

Date: 2026-12-20

## Problem

On the phone booking dialog (final contact / questions step), focusing an input opens the software keyboard and the dialog misbehaves:

1. **Open:** the card jitters / shakes while the keyboard animates in.
2. **Close:** the card crawls back toward the screen center instead of snapping, often taking a long time.

Recorded on a real phone (Telegram / Safari visual viewport).

## Root cause

The overlay is pinned to `window.visualViewport` every animation frame (`--vv-top`, `--vv-height`) while the sheet is `align-items: center`.

While the keyboard animates, visual viewport height changes continuously:

- Centering in a shrinking box makes the card jump every frame (jitter).
- After the keyboard class drops (`keyboard < 80px`), centering in a *growing* box slides the card slowly back to geometric center (the crawl).
- `window.scrollTo(0, 0)` runs on visualViewport `scroll` as well as resize, fighting iOS/Telegram keyboard scroll.
- Toggling `.salon-dialog--keyboard` also hides subtitle/progress and changes padding in the same frames as the size animation.

The overlay must still follow the visual viewport so the keyboard does not cover fields. The bug is **recentering and document-scroll fighting during the animation**, not the pin itself.

## Goals

- Keyboard open: dialog stays stable; focused field remains visible; no shake.
- Keyboard close: card snaps back to center in one frame. No crawl.
- Desktop / tablet (`min-width: 768px`) unchanged.
- Contact and questions steps both work.

## Approach (chosen)

**Pin overlay to visual viewport. Align the sheet to the top while any keyboard inset is present. Snap to center only after the inset is gone. Never reset `window` scroll from visualViewport events.**

Rejected:

- Stop tracking visualViewport: iOS/Telegram cover the focused field.
- Translate-only by `offsetTop`: iOS typically shrinks height from the bottom with `offsetTop === 0`.

## Viewport frame (pure)

`lib/bookslot/bookingDialogViewport.ts` owns the math. The React hook only applies the result.

Inset: `max(0, layoutHeight - visualHeight - visualOffsetTop)`.

Hysteresis:

- Open keyboard mode when inset `> 24` px (`KEYBOARD_OPEN_PX`).
- Stay in keyboard mode until inset `<= 16` px (`KEYBOARD_CLOSE_PX`).

Frame:

- `top/left/width/height` are rounded visual viewport geometry.
- `keyboardOpen` is the hysteresis flag (maps to `.salon-dialog--keyboard`).

`shouldResetDocumentScroll` is true only when `window.scrollX` or `window.scrollY` is non-zero. VisualViewport scroll must not trigger `window.scrollTo`.

## Hook

`useBookingDialogViewport` stays phone-only (`max-width: 767.98px`), still listens to visualViewport `resize`/`scroll` and window `resize`/`orientationchange`, still rAF-coalesces, still sets `html { overflow: hidden }` while open.

Changes:

- Compute the frame with the pure function, passing previous `keyboardOpen`.
- Do not call `window.scrollTo` from visualViewport `scroll`.
- If `shouldResetDocumentScroll`, `window.scrollTo(0, 0)` once (layout scroll only).

`scrollBookingFieldIntoView` stays inner-scroller only.

## CSS

Phone overlay:

- `inset: auto; right: auto; bottom: auto` so Tailwind `open:inset-0` cannot over-constrain height.
- `transition: none` on overlay position/size and on `.booking-sheet` transform/top/margin.
- Default: `align-items: center`.
- `.salon-dialog--keyboard`: `align-items: flex-start` immediately (no transition). Compact header is allowed as a one-shot snap under hysteresis.

Do not interpolate alignment with CSS transitions.

## Out of scope

- Desktop dialog.
- Changing the booking step flow or fields.
- Global `IosInputZoomFix` unless this fix is insufficient (inputs already use 16px on iOS).

## Testing

Vitest on the pure frame: no keyboard, open threshold, close hysteresis, rounded geometry, document-scroll helper. Browser verification of contact-step focus after implementation.
