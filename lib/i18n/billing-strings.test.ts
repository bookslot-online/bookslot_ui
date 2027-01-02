import { describe, expect, it } from "vitest";
import { billingStrings } from "./billing-strings";
import type { AppLocale } from "./locales";

const FOREVER_FREE = /forever.?free|безкоштовно назавжди|назавжди безкоштов/i;

describe("billingStrings", () => {
  it("uk and en include a pay CTA", () => {
    expect(billingStrings("uk").payNow).toMatch(/оплат/i);
    expect(billingStrings("en").payNow).toMatch(/pay/i);
  });

  it("past-due uses update-payment CTA and unpaid/canceled pause bookings copy", () => {
    expect(billingStrings("en").updatePayment).toMatch(/update|card|payment/i);
    expect(billingStrings("uk").updatePayment).toMatch(/карт|оплат/i);
    expect(billingStrings("en").bookingsPaused).toMatch(/paused|guest/i);
    expect(billingStrings("uk").bookingsPaused).toMatch(/запис/i);
    expect(billingStrings("en").pastDueHelp).toMatch(/grace|card|update/i);
  });

  it("has trial, unpaid, and past-due banners with a days placeholder", () => {
    expect(billingStrings("en").bannerTrial).toContain("{n}");
    expect(billingStrings("en").bannerTrial).toMatch(/trial/i);
    expect(billingStrings("en").bannerUnpaid).toMatch(/paused|subscribe/i);
    expect(billingStrings("en").bannerPastDue).toMatch(/card|payment/i);
    expect(billingStrings("uk").bannerTrial).toContain("{n}");
    expect(billingStrings("uk").bannerUnpaid).toMatch(/підписк/i);
  });

  it("does not claim forever-free in uk or en", () => {
    for (const locale of ["uk", "en"] as const) {
      const blob = Object.values(billingStrings(locale)).join(" ");
      expect(blob).not.toMatch(FOREVER_FREE);
    }
  });

  it("free-now copy answers pay-now without a feature inventory", () => {
    expect(billingStrings("en").freeNowTitle.toLowerCase()).toMatch(/pay|free/);
    expect(billingStrings("en").freeNowBody).not.toMatch(/every feature/i);
    expect(billingStrings("en").freeNowBody).not.toMatch(/site, services, calendar, and bookings/i);
    expect(billingStrings("en").freeNowBody.toLowerCase()).toMatch(/monthly plan/);
    expect(billingStrings("uk").freeNowBody).not.toMatch(/живий продукт/i);
    expect(billingStrings("uk").freeNowBody).toMatch(/безкоштовно/);
    expect(billingStrings("uk").freeNowBody).toMatch(/щомісячний тариф/);
  });

  it("falls back unknown locales to English, never Czech or Ukrainian", () => {
    const missing = billingStrings("missing" as AppLocale);
    expect(missing).toEqual(billingStrings("en"));
    expect(missing.title).not.toMatch(/Fakturace/i);
    expect(missing.payNow).not.toBe(billingStrings("cs").payNow);
    expect(missing.title).not.toBe(billingStrings("uk").title);
  });
});
