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
  it("maps titles to uk+en and omits foreign ids", () => {
    const payload = toOnboardingTreatments([
      { id: "trt_foreign", title: "Манікюр", priceMajor: "450", durationMinutes: "60" },
    ]);
    expect(payload).toEqual([
      {
        titlesByLocale: { uk: "Манікюр", en: "Манікюр" },
        descriptionsByLocale: { uk: "", en: "" },
        priceMinorUnits: 45000,
        durationMinutes: 60,
        sortIndex: 1,
      },
    ]);
    expect(payload[0]).not.toHaveProperty("id");
    expect(payload[0]).not.toHaveProperty("workspaceId");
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
    expect(drafts[0]).toEqual({ title: "Манікюр", priceMajor: "450", durationMinutes: "60" });
    expect(drafts[0]).not.toHaveProperty("id");
  });
});

