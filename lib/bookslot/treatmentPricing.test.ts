import { describe, expect, it } from "vitest";
import {
  catalogPriceAmount,
  formatDurationRange,
  hourlyDurationOptions,
  hourlyMinMax,
  isHourlyPricing,
  isValidHourlyDuration,
  quoteHourlyMinorUnits,
  quoteTreatmentMinorUnits,
  isValidHourlyRange,
  isOptionPricing,
  optionDurationRange,
  optionPriceRange,
  pricingFromAdminForm,
  resolveTreatmentPricing,
} from "./treatmentPricing";

describe("resolveTreatmentPricing", () => {
  it("treats legacy root fields as FIXED", () => {
    const p = resolveTreatmentPricing({ priceMinorUnits: 65000, durationMinutes: 60 });
    expect(p).toEqual({ mode: "FIXED", amountMinorUnits: 65000, durationMinutes: 60 });
    expect(isHourlyPricing(p)).toBe(false);
  });

  it("prefers nested pricing", () => {
    const p = resolveTreatmentPricing({
      priceMinorUnits: 1,
      durationMinutes: 15,
      pricing: { mode: "HOURLY", amountMinorUnits: 150000, minDurationMinutes: 60, maxDurationMinutes: 360 },
    });
    expect(p.mode).toBe("HOURLY");
    expect(p.amountMinorUnits).toBe(150000);
    expect(isHourlyPricing(p)).toBe(true);
  });
});

describe("hourlyDurationOptions", () => {
  it("walks inclusive 30-minute steps", () => {
    expect(hourlyDurationOptions(60, 180)).toEqual([60, 90, 120, 150, 180]);
  });
});

describe("quoteHourlyMinorUnits", () => {
  it("matches server rounding", () => {
    expect(quoteHourlyMinorUnits(150000, 210)).toBe(525000);
    expect(quoteHourlyMinorUnits(99, 90)).toBe(149);
  });
});

describe("quoteTreatmentMinorUnits", () => {
  it("uses amount for FIXED and rate×hours for HOURLY", () => {
    expect(quoteTreatmentMinorUnits({ mode: "FIXED", amountMinorUnits: 45000, durationMinutes: 45 })).toBe(45000);
    expect(
      quoteTreatmentMinorUnits(
        { mode: "HOURLY", amountMinorUnits: 150000, minDurationMinutes: 60, maxDurationMinutes: 360 },
        210,
      ),
    ).toBe(525000);
  });
});

describe("isValidHourlyRange", () => {
  it("requires 30-minute steps between 30 and 720 with min ≤ max", () => {
    expect(isValidHourlyRange(30, 60)).toBe(true);
    expect(isValidHourlyRange(60, 240)).toBe(true);
    expect(isValidHourlyRange(720, 720)).toBe(true);
    expect(isValidHourlyRange(15, 60)).toBe(false);
    expect(isValidHourlyRange(0, 60)).toBe(false);
    expect(isValidHourlyRange(45, 120)).toBe(false);
    expect(isValidHourlyRange(240, 60)).toBe(false);
    expect(isValidHourlyRange(30, 750)).toBe(false);
  });
});

describe("isValidHourlyDuration", () => {
  const p = { mode: "HOURLY" as const, amountMinorUnits: 100, minDurationMinutes: 60, maxDurationMinutes: 240 };
  it("accepts in-range 30-minute values", () => {
    expect(isValidHourlyDuration(p, 90)).toBe(true);
    expect(isValidHourlyDuration(p, 45)).toBe(false);
    expect(isValidHourlyDuration(p, 300)).toBe(false);
  });
});

describe("formatDurationRange", () => {
  it("joins min and max with an en dash", () => {
    expect(formatDurationRange(60, 360, "uk")).toMatch(/1/);
    expect(formatDurationRange(60, 360, "uk")).toMatch(/6/);
    expect(formatDurationRange(60, 360, "uk")).toContain("–");
  });
});

describe("option ranges", () => {
  const options = resolveTreatmentPricing({
    pricing: {
      mode: "OPTIONS",
      amountMinorUnits: 280000,
      promptByLocale: { cs: "Délka?" },
      options: [
        { id: "a", labelByLocale: { cs: "2" }, priceMinorUnits: 280000, durationMinutes: 90 },
        { id: "b", labelByLocale: { cs: "5" }, priceMinorUnits: 440000, durationMinutes: 180 },
      ],
    },
  });

  it("reads min–max price and duration", () => {
    expect(isOptionPricing(options)).toBe(true);
    expect(optionPriceRange(options)).toEqual({ min: 280000, max: 440000 });
    expect(optionDurationRange(options)).toEqual({ min: 90, max: 180 });
  });
});

describe("pricingFromAdminForm", () => {
  it("builds FIXED and HOURLY payloads", () => {
    expect(pricingFromAdminForm({
      mode: "FIXED",
      amountMinorUnits: 45000,
      durationMinutes: 45,
      minDurationMinutes: 60,
      maxDurationMinutes: 240,
    })).toEqual({ mode: "FIXED", amountMinorUnits: 45000, durationMinutes: 45 });
    expect(pricingFromAdminForm({
      mode: "HOURLY",
      amountMinorUnits: 150000,
      durationMinutes: 45,
      minDurationMinutes: 60,
      maxDurationMinutes: 240,
    })).toEqual({
      mode: "HOURLY",
      amountMinorUnits: 150000,
      minDurationMinutes: 60,
      maxDurationMinutes: 240,
    });
  });
});

describe("hourlyMinMax / catalogPriceAmount", () => {
  it("reads min max and rate from hourly pricing", () => {
    const p = resolveTreatmentPricing({
      pricing: { mode: "HOURLY", amountMinorUnits: 150000, minDurationMinutes: 60, maxDurationMinutes: 240 },
    });
    expect(hourlyMinMax(p)).toEqual({ min: 60, max: 240 });
    expect(catalogPriceAmount(p)).toBe(150000);
  });
});
