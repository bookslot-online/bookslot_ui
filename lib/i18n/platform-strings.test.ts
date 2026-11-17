import { describe, expect, it } from "vitest";
import { clampLandingLocale, platformStrings } from "./platform-strings";

const CZECH_HERO = /Vytvořit/;
const CZECH_TITLE = /Rezervační/;
const FREE_CLAIM = /mvp|безкоштовно|free to use|no payment/i;

describe("platformStrings", () => {
  it("uk hero is SaaS not a single salon", () => {
    const c = platformStrings("uk");
    expect(c.heroCta.toLowerCase()).toMatch(/сайт|створ/);
    expect(c.title.toLowerCase()).not.toMatch(/oksana/);
  });
  it("en CTA creates a site", () => {
    const c = platformStrings("en");
    expect(c.heroCta.toLowerCase()).toMatch(/create|site|website/);
    expect(c.title.toLowerCase()).not.toMatch(/oksana/);
  });
  it("falls back to uk then en, never Czech", () => {
    const missing = platformStrings("missing" as never);
    expect(missing).toEqual(platformStrings("uk"));
    expect(missing.heroCta).not.toMatch(CZECH_HERO);
    expect(missing.title).not.toMatch(CZECH_TITLE);
  });
  it("pl catalog is Ukrainian SaaS copy, not Czech", () => {
    const c = platformStrings("pl");
    expect(c).toEqual(platformStrings("uk"));
    expect(c.heroCta).not.toMatch(CZECH_HERO);
    expect(c.title).not.toMatch(CZECH_TITLE);
  });
  it("does not claim the product is free", () => {
    for (const locale of ["uk", "en", "cs", "de", "fr"] as const) {
      const copy = platformStrings(locale);
      expect(copy.priceBody).not.toMatch(FREE_CLAIM);
      expect(copy.priceLabel).not.toMatch(FREE_CLAIM);
    }
  });
  it("uses audience niches titles", () => {
    expect(platformStrings("uk").nichesTitle).toBe("Кому підійде");
    expect(platformStrings("en").nichesTitle).toBe("Who it’s for");
    expect(platformStrings("cs").nichesTitle).toBe("Pro koho to je");
    expect(platformStrings("de").nichesTitle).toBe("Für wen");
    expect(platformStrings("fr").nichesTitle).toBe("Pour qui");
  });
  it("lists at least 16 niches", () => {
    for (const locale of ["uk", "en", "cs", "de", "fr"] as const) {
      expect(platformStrings(locale).niches.length).toBeGreaterThanOrEqual(16);
    }
  });
});

describe("clampLandingLocale", () => {
  it("keeps en, maps cs/pl/unknown cookies to uk", () => {
    expect(clampLandingLocale("en")).toBe("en");
    expect(clampLandingLocale(undefined)).toBe("uk");
    expect(clampLandingLocale("uk")).toBe("uk");
    expect(clampLandingLocale("cs")).toBe("uk");
    expect(clampLandingLocale("pl")).toBe("uk");
    expect(clampLandingLocale("ru")).toBe("uk");
    expect(clampLandingLocale("not-a-locale")).toBe("uk");
  });
});
