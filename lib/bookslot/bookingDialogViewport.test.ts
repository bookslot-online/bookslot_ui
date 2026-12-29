import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  bookingBackgroundScrollLock,
  bookingDialogViewportFrame,
  keyboardInsetPx,
  shouldResetDocumentScroll,
  shouldResetIosZoomAfterKeyboard,
} from "./bookingDialogViewport";

const rest = {
  layoutWidth: 390,
  layoutHeight: 844,
  visualOffsetTop: 0,
  visualOffsetLeft: 0,
  visualWidth: 390,
  visualHeight: 844,
  fieldFocused: false,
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
  it("pins the overlay to the layout viewport, not the visual viewport", () => {
    const frame = bookingDialogViewportFrame({
      ...rest,
      visualOffsetTop: 12,
      visualWidth: 389.6,
      visualHeight: 500,
      fieldFocused: true,
    });
    expect(frame).toEqual({
      top: 0,
      left: 0,
      width: 390,
      height: 844,
      keyboardOpen: true,
    });
  });

  it("opens keyboard mode from field focus before the visual inset grows", () => {
    const frame = bookingDialogViewportFrame({
      ...rest,
      fieldFocused: true,
    });
    expect(frame.keyboardOpen).toBe(true);
  });

  it("clears keyboard mode as soon as the field blurs, even if inset remains", () => {
    const frame = bookingDialogViewportFrame({
      ...rest,
      visualHeight: 500,
      fieldFocused: false,
    });
    expect(frame.keyboardOpen).toBe(false);
    expect(frame.height).toBe(844);
    expect(frame.top).toBe(0);
  });
});

describe("shouldResetIosZoomAfterKeyboard", () => {
  it("skips the viewport-meta zoom dance while the booking dialog is open", () => {
    expect(shouldResetIosZoomAfterKeyboard(true)).toBe(false);
    expect(shouldResetIosZoomAfterKeyboard(false)).toBe(true);
  });
});

describe("salon.css keyboard sheet alignment", () => {
  it("top-aligns the booking sheet while the keyboard class is on", () => {
    const css = readFileSync(resolve(__dirname, "../../app/salon/salon.css"), "utf8");
    expect(css).toMatch(
      /\.salon-dialog\[open\]\.salon-dialog--keyboard\s+\.booking-sheet\s*\{[^}]*align-self:\s*flex-start/,
    );
  });

  it("does not size the phone overlay from visual-viewport CSS variables", () => {
    const css = readFileSync(resolve(__dirname, "../../app/salon/salon.css"), "utf8");
    const phoneBlock = css.slice(css.indexOf("@media (max-width: 767.98px)"));
    const overlay = phoneBlock.slice(
      phoneBlock.indexOf(".salon-dialog[open] {"),
      phoneBlock.indexOf(".salon-dialog[open] .booking-sheet"),
    );
    expect(overlay).not.toMatch(/--vv-height/);
    expect(overlay).not.toMatch(/--vv-top/);
  });
});

describe("shouldResetDocumentScroll", () => {
  it("never jumps the salon page to the origin while booking is open", () => {
    expect(shouldResetDocumentScroll(0, 0)).toBe(false);
    expect(shouldResetDocumentScroll(0, 12)).toBe(false);
    expect(shouldResetDocumentScroll(-3, 0)).toBe(false);
  });
});

describe("bookingBackgroundScrollLock", () => {
  it("freezes the page at the current offset instead of scrolling to top", () => {
    expect(bookingBackgroundScrollLock(640)).toEqual({
      htmlOverflow: "hidden",
      bodyPosition: "fixed",
      bodyTop: "-640px",
      bodyWidth: "100%",
    });
  });
});
