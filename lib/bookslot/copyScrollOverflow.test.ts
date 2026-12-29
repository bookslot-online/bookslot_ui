import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { copyScrollOverflowState } from "./copyScrollOverflow";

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
});
