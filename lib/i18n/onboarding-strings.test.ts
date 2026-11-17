import { describe, expect, it } from "vitest";
import { clampOnboardingLocale, onboardingStrings } from "./onboarding-strings";

describe("onboardingStrings", () => {
  it("uses Ukrainian and English, never Czech staff copy", () => {
    expect(onboardingStrings("uk").registerTitle).toMatch(/акаунт/i);
    expect(onboardingStrings("en").registerTitle.toLowerCase()).toMatch(/account/);
    expect(onboardingStrings("uk").registerTitle).not.toMatch(/Registrace/);
    expect(onboardingStrings("cs")).toEqual(onboardingStrings("uk"));
  });

  it("uses uk and en empty-state copy for services", () => {
    expect(onboardingStrings("uk").servicesEmpty).toBe("Додай першу послугу");
    expect(onboardingStrings("en").servicesEmpty).toBe("Add your first service");
  });
});

describe("clampOnboardingLocale", () => {
  it("keeps en and maps other cookies to uk", () => {
    expect(clampOnboardingLocale("en")).toBe("en");
    expect(clampOnboardingLocale("uk")).toBe("uk");
    expect(clampOnboardingLocale("cs")).toBe("uk");
  });
});
