import { describe, expect, it } from "vitest";
import { clampLandingLocale, platformStrings } from "./platform-strings";

const CZECH_HERO = /Vytvořit/;
const CZECH_TITLE = /Rezervační/;

describe("platformStrings", () => {
  it("uk hero is SaaS not a single salon", () => {
    const c = platformStrings("uk");
    expect(c.heroCta.toLowerCase()).toMatch(/сайт|створ/);
    expect(c.title.toLowerCase()).not.toMatch(/oksana/);
    expect(c.priceBody.toLowerCase()).toMatch(/mvp|без оплат|безкоштов/);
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
  it("cs and pl catalogs are Ukrainian SaaS copy, not Czech", () => {
    for (const locale of ["cs", "pl"] as const) {
      const c = platformStrings(locale);
      expect(c).toEqual(platformStrings("uk"));
      expect(c.heroCta).not.toMatch(CZECH_HERO);
      expect(c.title).not.toMatch(CZECH_TITLE);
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
