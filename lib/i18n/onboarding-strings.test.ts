import { describe, expect, it } from "vitest";
import { onboardingStrings } from "./onboarding-strings";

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

  it("covers sequential email and phone verification copy", () => {
    expect(onboardingStrings("en").profileVerificationStepEmail).toMatch(/email/i);
    expect(onboardingStrings("uk").profileVerificationStepPhone).toMatch(/телефон/i);
    expect(onboardingStrings("en").emailVerificationCodeSent).toContain("{email}");
    expect(onboardingStrings("uk").phoneVerificationCodeSent).toContain("{phone}");
    expect(onboardingStrings("en").phoneVerificationResendInlineWait).toContain("{seconds}");
  });
});

describe("onboarding chrome locales", () => {
  it("keeps cs/de/fr catalogs without clamping to a single language", () => {
    expect(onboardingStrings("cs")).toEqual(onboardingStrings("uk"));
    expect(onboardingStrings("de")).toEqual(onboardingStrings("en"));
    expect(onboardingStrings("fr")).toEqual(onboardingStrings("en"));
  });
});
