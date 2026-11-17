import { describe, expect, it } from "vitest";
import { platformStrings } from "./platform-strings";

const CZECH_HERO = /Vytvořit/;
const CZECH_TITLE = /Rezervační/;
const FREE_CLAIM = /mvp|безкоштовно|free to use|no payment|early access|ранній доступ|raný přístup|früher zugang|accès anticipé/i;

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
  it("states one monthly plan with local currency", () => {
    expect(platformStrings("uk").priceAmount).toBe("500 ₴");
    expect(platformStrings("en").priceAmount).toBe("$10");
    expect(platformStrings("cs").priceAmount).toBe("250 Kč");
    expect(platformStrings("de").priceAmount).toBe("10 €");
    expect(platformStrings("fr").priceAmount).toBe("10 €");
    expect(platformStrings("en").pricePeriod).toMatch(/month/i);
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
  it("capitalizes the Bookslot wordmark", () => {
    for (const locale of ["uk", "en", "cs", "de", "fr"] as const) {
      expect(platformStrings(locale).brandLabel).toBe("Bookslot");
    }
  });
  it("has multi-column footer labels", () => {
    const en = platformStrings("en");
    expect(en.footerColProduct).toBe("Product");
    expect(en.footerColAudience).toBeTruthy();
    expect(en.footerRights).toMatch(/rights/i);
  });
  it("has seven static weekday labels", () => {
    expect(platformStrings("uk").heroDays).toHaveLength(7);
    expect(platformStrings("en").heroDays[0]).toBe("Mon");
  });
  it("labels workspace admin entries in the account menu", () => {
    const en = platformStrings("en");
    expect(en.menuCalendar).toBe("Calendar");
    expect(en.menuAccount).toBe("Account");
    expect(en.menuSecurity).toBe("Security");
    expect(en.menuBilling).toBe("Billing");
    expect(en.menuStatistics).toBe("Statistics");
    expect(en.menuViewSite).toBe("View my site");
    expect(en.menuOnboarding).toBe("Onboarding");
  });
});

describe("platformStrings catalogs", () => {
  it("keeps Czech copy for cs instead of clamping to uk", () => {
    expect(platformStrings("cs").title).toMatch(CZECH_TITLE);
    expect(platformStrings("cs")).not.toEqual(platformStrings("uk"));
  });
});
