import { describe, expect, it } from "vitest";
import { APP_LOCALES } from "./locales";
import { onboardingStrings } from "./onboarding-strings";

describe("onboardingStrings", () => {
  it("covers publish content responsibility copy in every locale", () => {
    expect(onboardingStrings("en").publishConsent).toBe(
      "I am responsible for everything on this site, including photos, text, and client information. I have the right to use every image. Bookslot only provides the software.",
    );
    for (const locale of APP_LOCALES) {
      expect(onboardingStrings(locale).publishConsent.trim().length, `${locale}.publishConsent`).toBeGreaterThan(0);
    }
  });

  it("covers register consent copy in every locale", () => {
    const en = onboardingStrings("en");
    expect(
      en.registerConsent.replace("{terms}", en.registerConsentTerms).replace("{privacy}", en.registerConsentPrivacy),
    ).toBe("I agree to the Terms and Privacy Policy.");
    for (const locale of APP_LOCALES) {
      const t = onboardingStrings(locale);
      expect(t.registerConsent).toContain("{terms}");
      expect(t.registerConsent).toContain("{privacy}");
      expect(t.registerConsentTerms.trim().length).toBeGreaterThan(2);
      expect(t.registerConsentPrivacy.trim().length).toBeGreaterThan(2);
    }
  });

  it("keeps unique consent copy for pl vs uk and pt-BR vs es", () => {
    const consentKeys = [
      "registerConsent",
      "registerConsentTerms",
      "registerConsentPrivacy",
      "publishConsent",
    ] as const;
    for (const key of consentKeys) {
      expect(onboardingStrings("pl")[key], `pl.${key}`).not.toBe(onboardingStrings("uk")[key]);
      expect(onboardingStrings("pt-BR")[key], `pt-BR.${key}`).not.toBe(onboardingStrings("es")[key]);
    }
  });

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
    expect(onboardingStrings("cs").registerTitle).toEqual(onboardingStrings("uk").registerTitle);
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

  it("offers free-access copy after publish without adding a wizard step", () => {
    expect(onboardingStrings("en").steps).toHaveLength(4);
    expect(onboardingStrings("uk").steps).toHaveLength(4);
    expect(onboardingStrings("en").livePayTitle.toLowerCase()).toMatch(/free/);
    expect(onboardingStrings("en").livePayBody.toLowerCase()).not.toMatch(/\b14\b/);
    expect(onboardingStrings("en").livePayCta.toLowerCase()).toMatch(/billing/);
    expect(onboardingStrings("uk").livePayTitle).toMatch(/безкоштовн/i);
    expect(onboardingStrings("uk").livePayCta).toMatch(/оплат/i);
    expect(onboardingStrings("ru").livePayTitle).toMatch(/бесплатн/i);
  });

  it("covers live-site success copy in Ukrainian and English", () => {
    expect(onboardingStrings("en").liveTitle.toLowerCase()).toMatch(/live/);
    expect(onboardingStrings("uk").liveTitle).toMatch(/опубліковано/i);
    expect(onboardingStrings("en").liveOpenSite.toLowerCase()).toMatch(/open site/);
    expect(onboardingStrings("uk").liveOpenSite).toMatch(/Відкрити сайт/);
    expect(onboardingStrings("en").liveOpenAdmin.toLowerCase()).toMatch(/calendar/);
    expect(onboardingStrings("uk").liveOpenAdmin).toMatch(/календар/i);
  });

  it("tells owners not to share a raw site and how to finish it", () => {
    const en = onboardingStrings("en");
    const uk = onboardingStrings("uk");
    expect(en.liveCopy.toLowerCase()).toMatch(/not|don't|do not/);
    expect(en.liveCopy.toLowerCase()).toMatch(/client|guest/);
    expect(en.liveCopy.toLowerCase()).toMatch(/hero|photo/);
    expect(en.liveNextSteps.length).toBeGreaterThanOrEqual(3);
    expect(en.liveNextSteps.every((step) => step.title && step.hint && step.id)).toBe(true);
    expect(en.liveFinishHint.toLowerCase()).toMatch(/tap|card|open/);
    expect(en.liveCopyLinkCopied.toLowerCase()).toMatch(/copied/);
    expect(uk.liveCopy).toMatch(/клієнт/i);
    expect(uk.liveCopyLinkCopied.toLowerCase()).toMatch(/скопійовано/);
    expect(uk.liveFinishHint).toMatch(/картк/i);
    expect(uk.liveNextSteps.map((step) => step.title).join(" ")).toMatch(/фото|годин/i);
  });

  it("asks for a default service currency on the address step", () => {
    expect(onboardingStrings("uk").currencyLabel).toMatch(/валют/i);
    expect(onboardingStrings("en").currencyLabel.toLowerCase()).toMatch(/currency/);
  });

  it("covers sequential email and phone verification copy", () => {
    expect(onboardingStrings("en").profileVerificationStepEmail).toMatch(/email/i);
    expect(onboardingStrings("en").profileVerificationEmailOnly.toLowerCase()).toMatch(/confirm.*email|email/);
    expect(onboardingStrings("uk").profileVerificationEmailOnly).toMatch(/email/i);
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
    expect(onboardingStrings("cs").registerTitle).toEqual(onboardingStrings("uk").registerTitle);
    expect(onboardingStrings("de").registerTitle).toEqual(onboardingStrings("en").registerTitle);
    expect(onboardingStrings("fr").registerTitle).toEqual(onboardingStrings("en").registerTitle);
  });
});

const SIGNUP_PHONE_KEYS = [
  "registerPhoneOptional",
  "registerPhoneHelper",
  "registerPhoneSkip",
  "phoneVerifySkip",
  "phoneVerifySkipHint",
] as const;

describe("onboarding optional phone copy", () => {
  it("exposes non-empty signup phone keys for uk, en, cs, ru, de, fr", () => {
    for (const locale of ["uk", "en", "cs", "ru", "de", "fr"] as const) {
      const copy = onboardingStrings(locale);
      for (const key of SIGNUP_PHONE_KEYS) {
        const value = copy[key];
        expect(value, `${locale}.${key}`).toEqual(expect.any(String));
        expect(value.trim().length, `${locale}.${key}`).toBeGreaterThan(0);
      }
    }
  });

  it("keeps a non-empty English password label", () => {
    expect(onboardingStrings("en").password.trim().length).toBeGreaterThan(0);
  });

  it("explains SMS notify in Ukrainian without guilt for skipping", () => {
    const helper = onboardingStrings("uk").registerPhoneHelper;
    expect(helper).toMatch(/SMS|смс|повідом/iu);
    expect(helper).toMatch(/запис|брон|послуг/iu);
    expect(helper).toMatch(/пропуст|можна не|необов/iu);
    expect(helper.toLowerCase()).not.toMatch(/обов.?язков|на жаль|втратите|не зможете|must|required/iu);
  });
});
