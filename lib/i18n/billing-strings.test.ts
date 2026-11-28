import { describe, expect, it } from "vitest";
import { billingStrings } from "./billing-strings";
import type { AppLocale } from "./locales";

const FOREVER_FREE = /forever.?free|безкоштовно назавжди|назавжди безкоштов/i;

describe("billingStrings", () => {
  it("uk and en include a pay CTA", () => {
    expect(billingStrings("uk").payNow).toMatch(/оплат/i);
    expect(billingStrings("en").payNow).toMatch(/pay/i);
  });

  it("does not claim forever-free in uk or en", () => {
    for (const locale of ["uk", "en"] as const) {
      const blob = Object.values(billingStrings(locale)).join(" ");
      expect(blob).not.toMatch(FOREVER_FREE);
    }
  });

  it("falls back unknown locales to uk, never Czech", () => {
    const missing = billingStrings("missing" as AppLocale);
    expect(missing).toEqual(billingStrings("uk"));
    expect(missing.title).not.toMatch(/Fakturace|Fakturace/i);
    expect(missing.payNow).not.toBe(billingStrings("cs").payNow);
  });
});
