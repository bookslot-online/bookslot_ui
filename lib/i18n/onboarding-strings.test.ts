import { describe, expect, it } from "vitest";
import { onboardingStrings } from "./onboarding-strings";

describe("onboardingStrings", () => {
  it("uses Ukrainian and English, never Czech staff copy", () => {
    expect(onboardingStrings("uk").registerTitle).toMatch(/акаунт/i);
    expect(onboardingStrings("en").registerTitle.toLowerCase()).toMatch(/first/);
    expect(onboardingStrings("en").registerSubtitle.toLowerCase()).toMatch(/website/);
    expect(onboardingStrings("en").registerReassure.toLowerCase()).toMatch(/much time/);
    expect(onboardingStrings("uk").registerReassure).toMatch(/багато часу/);
    expect(onboardingStrings("de").registerReassure.toLowerCase()).toMatch(/much time/);
    expect(onboardingStrings("fr").registerReassure.toLowerCase()).toMatch(/much time/);
    expect(onboardingStrings("cs").registerReassure).toMatch(/багато часу/);
    expect(onboardingStrings("uk").registerTitle).not.toMatch(/Registrace/);
    expect(onboardingStrings("cs")).toEqual(onboardingStrings("uk"));
  });

  it("explains each visual field in guest language", () => {
    expect(onboardingStrings("uk").visualTitle).toMatch(/гості/i);
    expect(onboardingStrings("en").logoLabel.toLowerCase()).toMatch(/logo next to your name/);
    expect(onboardingStrings("uk").logoLabel).toMatch(/логотип/i);
    expect(onboardingStrings("uk").logoHint).toMatch(/літер/u);
    expect(onboardingStrings("uk").logoWrongSize).toMatch(/128/u);
    expect(onboardingStrings("en").heroLabel.toLowerCase()).toMatch(/cover at the top/);
    expect(onboardingStrings("uk").heroHint).toMatch(/гість/u);
    expect(onboardingStrings("en").accent.toLowerCase()).toMatch(/book button/);
    expect(onboardingStrings("uk").accent).toMatch(/Записатися/u);
    expect(onboardingStrings("en").customHex.toLowerCase()).toMatch(/your color/);
    expect(onboardingStrings("uk").customHex).toMatch(/колір/i);
  });

  it("uses plain client language for services, not staff jargon", () => {
    expect(onboardingStrings("uk").servicesEmpty).toBe("Додайте першу послугу");
    expect(onboardingStrings("en").servicesEmpty).toBe("Add your first service");
    expect(onboardingStrings("en").servicePrice.toLowerCase()).toBe("price");
    expect(onboardingStrings("uk").servicePrice).toBe("Ціна");
    expect(onboardingStrings("en").servicePrice).not.toMatch(/kopiyky|major units/i);
    expect(onboardingStrings("uk").servicePrice).not.toMatch(/копій/u);
    expect(onboardingStrings("en").serviceHours.toLowerCase()).toBe("hours");
    expect(onboardingStrings("en").serviceMinutes.toLowerCase()).toBe("minutes");
  });

  it("splits contacts and hours and keeps Instagram optional", () => {
    expect(onboardingStrings("en").steps).toEqual(["Address", "Brand", "Services", "Publish"]);
    expect(onboardingStrings("uk").steps).toHaveLength(4);
    expect(onboardingStrings("uk").contactTitle).toBe("Контакти");
    expect(onboardingStrings("uk").hoursTitle).toMatch(/годин/i);
    expect(onboardingStrings("en").socialsHint.toLowerCase()).toMatch(/optional/);
    expect(onboardingStrings("uk").socialsHint).toMatch(/Необов/u);
    expect(onboardingStrings("en").socialsHint.toLowerCase()).not.toMatch(/required/);
    expect(onboardingStrings("en").addressRequired.toLowerCase()).toMatch(/address/);
    expect(onboardingStrings("uk").addressRequired).toMatch(/адрес/i);
  });

  it("offers live pay copy after publish without adding a wizard step", () => {
    expect(onboardingStrings("en").steps).toHaveLength(4);
    expect(onboardingStrings("uk").steps).toHaveLength(4);
    expect(onboardingStrings("en").livePayTitle).toMatch(/14/);
    expect(onboardingStrings("en").livePayCta.toLowerCase()).toMatch(/pay/);
    expect(onboardingStrings("en").livePaySkip.toLowerCase()).toMatch(/without paying/);
    expect(onboardingStrings("uk").livePayTitle).toMatch(/14/);
    expect(onboardingStrings("uk").livePayCta).toBe("Оплатити");
    expect(onboardingStrings("uk").livePaySkip).toMatch(/без оплати/);
    expect(onboardingStrings("ru").livePayTitle).toBeTruthy();
  });

  it("covers live-site success copy in Ukrainian and English", () => {
    expect(onboardingStrings("en").liveTitle.toLowerCase()).toMatch(/live/);
    expect(onboardingStrings("uk").liveTitle).toMatch(/опубліковано/i);
    expect(onboardingStrings("en").liveOpenSite.toLowerCase()).toMatch(/open site/);
    expect(onboardingStrings("uk").liveOpenSite).toMatch(/Відкрити сайт/);
    expect(onboardingStrings("en").liveOpenAdmin.toLowerCase()).toMatch(/calendar/);
    expect(onboardingStrings("uk").liveOpenAdmin).toMatch(/календар/i);
  });

  it("asks for a default service currency on the address step", () => {
    expect(onboardingStrings("uk").currencyLabel).toMatch(/валют/i);
    expect(onboardingStrings("en").currencyLabel.toLowerCase()).toMatch(/currency/);
  });

  it("covers sequential email and phone verification copy", () => {
    expect(onboardingStrings("en").profileVerificationStepEmail).toMatch(/email/i);
    expect(onboardingStrings("uk").profileVerificationStepPhone).toMatch(/телефон/i);
    expect(onboardingStrings("en").emailVerificationCodeSent).toContain("{email}");
    expect(onboardingStrings("uk").phoneVerificationCodeSent).toContain("{phone}");
    expect(onboardingStrings("en").phoneVerificationResendInlineWait).toContain("{seconds}");
    expect(onboardingStrings("en").phoneVerificationSending).toBe("Sending…");
    expect(onboardingStrings("uk").phoneVerificationSending).toBe("Надсилаємо…");
    expect(onboardingStrings("uk").emailTaken).toMatch(/використовується/u);
    expect(onboardingStrings("en").emailTaken.toLowerCase()).toMatch(/already in use/);
  });
});

describe("onboarding chrome locales", () => {
  it("keeps cs/de/fr catalogs without clamping to a single language", () => {
    expect(onboardingStrings("cs")).toEqual(onboardingStrings("uk"));
    expect(onboardingStrings("de")).toEqual(onboardingStrings("en"));
    expect(onboardingStrings("fr")).toEqual(onboardingStrings("en"));
  });
});
