import { describe, expect, it } from "vitest";
import {
  draftsFromAdminTreatments,
  isCompleteOnboardingTreatment,
  priceMajorToMinorUnits,
  toOnboardingTreatments,
} from "./onboardingTreatments";

describe("priceMajorToMinorUnits", () => {
  it("converts major units to minor units with Math.round", () => {
    expect(priceMajorToMinorUnits(10)).toBe(1000);
    expect(priceMajorToMinorUnits("12.5")).toBe(1250);
    expect(priceMajorToMinorUnits("12.555")).toBe(1256);
    expect(priceMajorToMinorUnits("12,50")).toBe(1250);
  });
});

describe("toOnboardingTreatments", () => {
  it("inherits workspace default currency when the row has no override (services step no longer picks per row)", () => {
    const payload = toOnboardingTreatments(
      [{ title: "Манікюр", priceMajor: "450", durationMinutes: "60" }],
      "CZK",
      "uk",
    );
    expect(payload[0].currency).toBeNull();
  });

  it("maps titles to the source locale only and omits foreign ids", () => {
    const payload = toOnboardingTreatments(
      [{ id: "trt_foreign", title: "Манікюр", priceMajor: "450", durationMinutes: "60" }],
      "CZK",
      "uk",
    );
    expect(payload).toEqual([
      {
        titlesByLocale: { uk: "Манікюр" },
        descriptionsByLocale: { uk: "" },
        priceMinorUnits: 45000,
        durationMinutes: 60,
        sortIndex: 1,
        currency: null,
        pricing: { mode: "FIXED", amountMinorUnits: 45000, durationMinutes: 60 },
      },
    ]);
    expect(payload[0]).not.toHaveProperty("id");
    expect(payload[0]).not.toHaveProperty("workspaceId");
  });

  it("stores a service override when it differs from the workspace default", () => {
    const payload = toOnboardingTreatments(
      [{ title: "Gel", priceMajor: "40", durationMinutes: "45", currency: "EUR" }],
      "UAH",
    );
    expect(payload[0].currency).toBe("EUR");
  });
});

describe("isCompleteOnboardingTreatment", () => {
  it("requires a title, positive price, and positive duration", () => {
    expect(
      isCompleteOnboardingTreatment({ title: "Манікюр", priceMajor: "450", durationMinutes: "60" }),
    ).toBe(true);
    expect(isCompleteOnboardingTreatment({ title: " ", priceMajor: "450", durationMinutes: "60" })).toBe(false);
    expect(isCompleteOnboardingTreatment({ title: "Манікюр", priceMajor: "0", durationMinutes: "60" })).toBe(false);
    expect(isCompleteOnboardingTreatment({ title: "Манікюр", priceMajor: "450", durationMinutes: "0" })).toBe(false);
  });
});

describe("draftsFromAdminTreatments", () => {
  it("does not copy treatment ids into drafts", () => {
    const drafts = draftsFromAdminTreatments([
      { titlesByLocale: { uk: "Манікюр" }, priceMinorUnits: 45000, durationMinutes: 60 },
    ]);
    expect(drafts[0]).toEqual({ title: "Манікюр", priceMajor: "450", durationMinutes: "60", currency: undefined });
    expect(drafts[0]).not.toHaveProperty("id");
  });

  it("maps hourly admin rows to rate and min duration", () => {
    const drafts = draftsFromAdminTreatments([
      {
        titlesByLocale: { uk: "Cleaning" },
        priceMinorUnits: 1,
        durationMinutes: 15,
        pricing: { mode: "HOURLY", amountMinorUnits: 150000, minDurationMinutes: 60, maxDurationMinutes: 240 },
      },
    ]);
    expect(drafts[0]).toEqual({
      title: "Cleaning",
      priceMajor: "1500",
      durationMinutes: "60",
      currency: undefined,
    });
  });
});

