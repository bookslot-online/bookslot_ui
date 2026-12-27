import { describe, expect, it } from "vitest";
import {
  defaultHeroTextColor,
  heroTextStyleVars,
  normalizeHeroTextColor,
  normalizeHeroTextMode,
  normalizeHeroTextSize,
  resolveOptionalHeroLine,
  resolveOptionalLocalizedHeroLine,
  resolveVisitorHeroCity,
  resolveVisitorHeroTitle,
} from "./heroTextStyle";

describe("heroTextStyle", () => {
  it("falls back to glass / m for unknown values", () => {
    expect(normalizeHeroTextMode(undefined)).toBe("glass");
    expect(normalizeHeroTextMode("neon")).toBe("glass");
    expect(normalizeHeroTextMode("glass")).toBe("glass");
    expect(normalizeHeroTextMode("clear")).toBe("clear");
    expect(normalizeHeroTextMode("nothing")).toBe("nothing");
    expect(normalizeHeroTextMode("auto")).toBe("glass");
    expect(normalizeHeroTextMode("light")).toBe("glass");
    expect(normalizeHeroTextMode("dark")).toBe("glass");
    expect(normalizeHeroTextSize("xl")).toBe("m");
  });

  it("uses light copy as the stored default", () => {
    expect(defaultHeroTextColor("nothing")).toBe("#fffdf9");
    expect(defaultHeroTextColor("plaque")).toBe("#fffdf9");
    expect(defaultHeroTextColor("glass")).toBe("#fffdf9");
    expect(defaultHeroTextColor("clear")).toBe("#fffdf9");
  });

  it("sets text tokens for glass and keeps plaque opposite the text", () => {
    const glass = heroTextStyleVars("glass", "m", "#fffdf9");
    expect(glass["--hero-text" as keyof typeof glass]).toBe("#fffdf9");
    const plaque = heroTextStyleVars("plaque", "s", "#fffdf9");
    expect(plaque["--hero-plaque" as keyof typeof plaque]).toBe("#1a1410");
    expect(normalizeHeroTextColor("#C9A")).toBe("#cc99aa");
  });

  it("does not substitute default copy when the owner left the line empty", () => {
    expect(resolveOptionalHeroLine(true, "", "PREMIUM STUDIO")).toBe("");
    expect(resolveOptionalHeroLine(true, "  ", "Fallback")).toBe("");
    expect(resolveOptionalHeroLine(undefined, "", "Fallback")).toBe("");
    expect(resolveOptionalHeroLine(false, "Premium studio", "Fallback")).toBe("");
    expect(resolveOptionalHeroLine(true, "Custom", "Fallback")).toBe("Custom");
  });

  it("does not show another locale's owner hint", () => {
    const map = { cs: "Vyberte službu, čas a potvrďte – trvá to zhruba minutu." };
    expect(resolveOptionalLocalizedHeroLine(true, map, "uk", "Оберіть послугу")).toBe("Оберіть послугу");
    expect(resolveOptionalLocalizedHeroLine(true, map, "cs", "Fallback")).toBe(map.cs);
    expect(resolveOptionalLocalizedHeroLine(true, {}, "uk", "Оберіть послугу")).toBe("Оберіть послугу");
    expect(resolveOptionalLocalizedHeroLine(true, { uk: "" }, "uk", "Оберіть послугу")).toBe("Оберіть послугу");
    expect(resolveOptionalLocalizedHeroLine(false, map, "uk", "Оберіть послугу")).toBe("");
  });

  it("resolves title and city without borrowing", () => {
    expect(resolveVisitorHeroTitle({ cs: "Kadeřnictví Praha" }, "uk")).toBe("Kadeřnictví Praha");
    expect(resolveVisitorHeroTitle({ uk: "Перукарня Прага", cs: "Kadeřnictví Praha" }, "uk")).toBe("Перукарня Прага");
    expect(resolveVisitorHeroCity({ cs: "Hlavní město Praha" }, "Praha", "uk")).toBe("Praha");
    expect(resolveVisitorHeroCity({ uk: "Прага", cs: "Hlavní město Praha" }, "Praha", "uk")).toBe("Прага");
    expect(resolveVisitorHeroCity({ uk: "" }, "Praha", "uk")).toBe("");
  });
});
