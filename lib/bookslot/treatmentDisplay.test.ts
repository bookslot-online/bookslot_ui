import { describe, expect, it } from "vitest";
import { catalogDurationLabel, catalogPriceLabel } from "./treatmentDisplay";
import { resolveTreatmentPricing } from "./treatmentPricing";

const hourly = resolveTreatmentPricing({
  pricing: {
    mode: "HOURLY",
    amountMinorUnits: 150000,
    minDurationMinutes: 60,
    maxDurationMinutes: 360,
  },
});

const fixed = resolveTreatmentPricing({
  priceMinorUnits: 65000,
  durationMinutes: 60,
});

describe("catalogPriceLabel", () => {
  it("appends the per-hour suffix for hourly CZK in en", () => {
    expect(catalogPriceLabel(hourly, "CZK", "en", "/h")).toMatch(/\/h/);
  });

  it("does not append a suffix for fixed pricing", () => {
    expect(catalogPriceLabel(fixed, "CZK", "en", "/h")).not.toMatch(/\/h/);
  });
});

describe("catalogDurationLabel", () => {
  it("joins hourly min–max with an en dash for uk", () => {
    expect(catalogDurationLabel(hourly, "uk")).toContain("–");
  });
});

describe("OPTIONS catalog labels", () => {
  const options = resolveTreatmentPricing({
    pricing: {
      mode: "OPTIONS",
      amountMinorUnits: 280000,
      options: [
        { id: "a", labelByLocale: { cs: "2" }, priceMinorUnits: 280000, durationMinutes: 90 },
        { id: "b", labelByLocale: { cs: "5" }, priceMinorUnits: 440000, durationMinutes: 180 },
      ],
    },
  });

  it("joins min and max prices with an en dash", () => {
    const label = catalogPriceLabel(options, "CZK", "cs", "/h");
    expect(label).toContain("–");
    expect(label).not.toMatch(/\/h/);
  });

  it("joins min and max durations", () => {
    expect(catalogDurationLabel(options, "cs")).toContain("–");
  });
});
