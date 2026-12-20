import { readFileSync } from "node:fs";
import { resolve } from "node:path";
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
});

describe("salon.css keyboard sheet alignment", () => {
  it("top-aligns the booking sheet while the keyboard class is on", () => {
    const css = readFileSync(resolve(__dirname, "../../app/salon/salon.css"), "utf8");
    expect(css).toMatch(
      /\.salon-dialog\[open\]\.salon-dialog--keyboard\s+\.booking-sheet\s*\{[^}]*align-self:\s*flex-start/,
    );
  });
});

describe("shouldResetDocumentScroll", () => {
  it("is true only when the document itself is offset", () => {
    expect(shouldResetDocumentScroll(0, 0)).toBe(false);
    expect(shouldResetDocumentScroll(0, 12)).toBe(true);
    expect(shouldResetDocumentScroll(-3, 0)).toBe(true);
  });
});
