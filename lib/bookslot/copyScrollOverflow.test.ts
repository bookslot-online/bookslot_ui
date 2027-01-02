import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  copyScrollCanConsumeWheel,
  copyScrollOverflowState,
  wheelDeltaYPx,
} from "./copyScrollOverflow";

describe("copyScrollOverflowState", () => {
  it("is not overflow when content fits", () => {
    expect(copyScrollOverflowState(0, 200, 200)).toEqual({ overflow: false, atEnd: true });
    expect(copyScrollOverflowState(0, 200, 204)).toEqual({ overflow: false, atEnd: true });
  });

  it("is overflow at the top when content is taller", () => {
    expect(copyScrollOverflowState(0, 200, 400)).toEqual({ overflow: true, atEnd: false });
  });

  it("is at end near the bottom of overflowing copy", () => {
    expect(copyScrollOverflowState(192, 200, 400)).toEqual({ overflow: true, atEnd: true });
    expect(copyScrollOverflowState(100, 200, 400)).toEqual({ overflow: true, atEnd: false });
  });
});

describe("copyScrollCanConsumeWheel", () => {
  it("does not consume when copy fits", () => {
    expect(copyScrollCanConsumeWheel(0, 200, 200, 40)).toBe(false);
    expect(copyScrollCanConsumeWheel(0, 200, 200, -40)).toBe(false);
  });

  it("consumes only while overflowing copy can move in that direction", () => {
    expect(copyScrollCanConsumeWheel(0, 200, 400, 40)).toBe(true);
    expect(copyScrollCanConsumeWheel(0, 200, 400, -40)).toBe(false);
    expect(copyScrollCanConsumeWheel(100, 200, 400, 40)).toBe(true);
    expect(copyScrollCanConsumeWheel(100, 200, 400, -40)).toBe(true);
    expect(copyScrollCanConsumeWheel(192, 200, 400, 40)).toBe(false);
    expect(copyScrollCanConsumeWheel(192, 200, 400, -40)).toBe(true);
  });
});

describe("wheelDeltaYPx", () => {
  it("keeps pixel deltas and scales line and page modes", () => {
    expect(wheelDeltaYPx(80, 0, 800)).toBe(80);
    expect(wheelDeltaYPx(3, 1, 800)).toBe(48);
    expect(wheelDeltaYPx(1, 2, 800)).toBe(800);
  });
});

describe("salon.css stacked service copy scroller", () => {
  it("caps copy height on the phone layout so long descriptions stay a scroll window", () => {
    const css = readFileSync(resolve(__dirname, "../../app/salon/salon.css"), "utf8");
    const stacked = css.slice(css.lastIndexOf("/* Stacked phone/tablet"));
    const phoneBlock = stacked.slice(0, stacked.indexOf("\n}\n\n.salon-service-carousel-slide"));
    expect(phoneBlock).toMatch(/max-width:\s*767px/);
    expect(phoneBlock).toMatch(
      /\.salon-service-split-copy-scroll\s*\{[^}]*max-height:\s*min\(calc\(var\(--salon-service-panel-h\) \* 0\.5\),\s*32svh\)/,
    );
  });

  it("does not trap page wheel until copy actually overflows", () => {
    const css = readFileSync(resolve(__dirname, "../../app/salon/salon.css"), "utf8");
    const scroller = css.slice(css.indexOf(".salon-service-split-copy-scroll {"));
    const scrollerBlock = scroller.slice(0, scroller.indexOf("\n}"));
    expect(scrollerBlock).toMatch(/overflow-y:\s*hidden/);
    expect(scrollerBlock).not.toMatch(/overscroll-behavior:\s*contain/);
    expect(css).toMatch(
      /\.salon-service-copy-scroll-frame--overflow \.salon-service-split-copy-scroll\s*\{[^}]*overflow-y:\s*auto/,
    );
  });
});
