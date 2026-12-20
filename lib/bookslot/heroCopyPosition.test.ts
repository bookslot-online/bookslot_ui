import { describe, expect, it } from "vitest";
import { heroCopyStackClass } from "@/lib/csp/styleClasses";
import {
  HERO_COPY_DEFAULT_X,
  HERO_COPY_DEFAULT_Y,
  HERO_COPY_PRESETS,
  heroCopyStackStyle,
  normalizeHeroCopyPercent,
  nudgeHeroCopyPercent,
  pointerToHeroCopyPercent,
} from "./heroCopyPosition";

describe("heroCopyPosition", () => {
  it("defaults and clamps percents", () => {
    expect(normalizeHeroCopyPercent(undefined, HERO_COPY_DEFAULT_X)).toBe(8);
    expect(normalizeHeroCopyPercent(Number.NaN, HERO_COPY_DEFAULT_Y)).toBe(82);
    expect(normalizeHeroCopyPercent(-3, 8)).toBe(0);
    expect(normalizeHeroCopyPercent(140, 8)).toBe(100);
    expect(normalizeHeroCopyPercent(33.5, 8)).toBe(33.5);
  });

  it("maps percents so the stack stays inside the hero without CSS transform", () => {
    expect(heroCopyStackStyle(0, 0)).toEqual({
      left: "0%",
      top: "0%",
      translate: "-0% -0%",
    });
    expect(heroCopyStackStyle(100, 82)).toEqual({
      left: "100%",
      top: "82%",
      translate: "-100% -82%",
    });
    expect(heroCopyStackStyle(50, 50)).not.toHaveProperty("transform");
    expect(heroCopyStackClass(0, 0)).toContain("hero-copy-x-0");
    expect(heroCopyStackClass(100, 82)).toBe("hero-copy-stack hero-copy-x-100 hero-copy-y-82");
  });

  it("inverts pointer movement into percents", () => {
    const hero = { left: 0, top: 0, width: 1000, height: 500 };
    const card = { width: 400, height: 200 };
    expect(pointerToHeroCopyPercent({ clientX: 0, clientY: 0, hero, card, grabOffsetX: 0, grabOffsetY: 0 })).toEqual({
      x: 0,
      y: 0,
    });
    expect(pointerToHeroCopyPercent({ clientX: 600, clientY: 300, hero, card, grabOffsetX: 0, grabOffsetY: 0 })).toEqual({
      x: 100,
      y: 100,
    });
    expect(pointerToHeroCopyPercent({ clientX: 300, clientY: 150, hero, card, grabOffsetX: 0, grabOffsetY: 0 })).toEqual({
      x: 50,
      y: 50,
    });
  });

  it("nudges and keeps the same edge inset on every preset", () => {
    expect(nudgeHeroCopyPercent(8, 2)).toBe(10);
    expect(nudgeHeroCopyPercent(99, 8)).toBe(100);
    const insetX = HERO_COPY_DEFAULT_X;
    const insetY = 100 - HERO_COPY_DEFAULT_Y;
    expect(HERO_COPY_PRESETS["top-left"]).toEqual({ x: insetX, y: insetY });
    expect(HERO_COPY_PRESETS["top-center"]).toEqual({ x: 50, y: insetY });
    expect(HERO_COPY_PRESETS["top-right"]).toEqual({ x: 100 - insetX, y: insetY });
    expect(HERO_COPY_PRESETS["middle-left"]).toEqual({ x: insetX, y: 50 });
    expect(HERO_COPY_PRESETS["middle-center"]).toEqual({ x: 50, y: 50 });
    expect(HERO_COPY_PRESETS["middle-right"]).toEqual({ x: 100 - insetX, y: 50 });
    expect(HERO_COPY_PRESETS["bottom-left"]).toEqual({ x: insetX, y: HERO_COPY_DEFAULT_Y });
    expect(HERO_COPY_PRESETS["bottom-center"]).toEqual({ x: 50, y: HERO_COPY_DEFAULT_Y });
    expect(HERO_COPY_PRESETS["bottom-right"]).toEqual({ x: 100 - insetX, y: HERO_COPY_DEFAULT_Y });
  });
});
