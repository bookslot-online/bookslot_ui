import { describe, expect, it } from "vitest";
import { APP_LOCALES } from "./locales";
import { bookslotTranslations } from "./bookslotTranslations";

describe("bookslotTranslations auth", () => {
  it("is Bookslot owner login, not leftover beauty staff copy", () => {
    for (const locale of ["uk", "en", "cs"] as const) {
      const t = bookslotTranslations(locale);
      expect(t.auth.loginTitle.toLowerCase()).not.toMatch(/staff/);
      expect(t.auth.registerLink.toLowerCase()).not.toMatch(/staff/);
    }
    expect(bookslotTranslations("uk").auth.loginTitle).toBe("Увійти");
    expect(bookslotTranslations("en").auth.loginTitle).toBe("Log in");
    expect(bookslotTranslations("en").auth.identifier.toLowerCase()).toMatch(/email/);
    expect(bookslotTranslations("en").auth.identifier.toLowerCase()).toMatch(/phone/);
    expect(bookslotTranslations("en").auth.identifier.toLowerCase()).not.toMatch(/login/);
    expect(bookslotTranslations("uk").auth.identifier.toLowerCase()).not.toMatch(/логін/);
    expect(bookslotTranslations("en").auth.forgotPassword.toLowerCase()).toMatch(/forgot/);
  });

  it("gives de/fr/es/pt-BR/pl their own captchaRequired, not English", () => {
    const en = bookslotTranslations("en").auth.captchaRequired;
    const own = {
      de: bookslotTranslations("de").auth.captchaRequired,
      fr: bookslotTranslations("fr").auth.captchaRequired,
      es: bookslotTranslations("es").auth.captchaRequired,
      "pt-BR": bookslotTranslations("pt-BR").auth.captchaRequired,
      pl: bookslotTranslations("pl").auth.captchaRequired,
    };
    for (const [locale, text] of Object.entries(own)) {
      expect(text, locale).not.toBe(en);
      expect(text.length, locale).toBeGreaterThan(8);
    }
  });
});

describe("bookslotTranslations account and security", () => {
  it("exposes English account and MFA copy", () => {
    const t = bookslotTranslations("en");
    expect(t.account.userInformation).toBe("User information");
    expect(t.account.firstName).toBe("First name");
    expect(t.account.lastName).toBe("Last name");
    expect(t.account.emailAddress).toBe("Email");
    expect(t.account.phoneNumber).toBe("Phone");
    expect(t.security.title).toBe("Security");
    expect(t.security.enableTotp).toMatch(/TOTP|authenticator/i);
    expect(t.security.enabled).toBe("on");
    expect(t.security.disabled).toBe("off");
  });

  it("does not leave MFA copy in Czech for English", () => {
    const t = bookslotTranslations("en");
    expect(t.security.title).not.toMatch(/Zabezpečení/);
    expect(t.security.loading).not.toMatch(/Načítání/);
    expect(t.security.startSetup).not.toMatch(/Spustit/);
  });

  it("keeps Ukrainian account labels", () => {
    const t = bookslotTranslations("uk");
    expect(t.account.userInformation).toMatch(/інформ/i);
    expect(t.security.title).toMatch(/безпек/i);
  });

  it("uses Ukrainian for clients, not Czech", () => {
    const t = bookslotTranslations("uk");
    expect(t.admin.clients).toBe("Клієнти");
    expect(t.admin.clientLanguage).toBe("Мова");
    expect(t.admin.addClient).toBe("Додати клієнта");
    expect(t.admin.givenName).toMatch(/Ім/);
    expect(t.admin.salonProfile).toMatch(/студі/i);
    expect(t.admin.salonProfile).not.toMatch(/салон/i);
  });
});

describe("bookslotTranslations hero optional copy", () => {
  it("keeps kicker and hint examples without empty-to-hide copy", () => {
    expect(bookslotTranslations("en").admin.heroKickerHint.toLowerCase()).toMatch(/premium studio/);
    expect(bookslotTranslations("en").admin.heroHintHint.toLowerCase()).toMatch(/pick a service/);
    expect(bookslotTranslations("en").admin.heroKickerHint.toLowerCase()).not.toMatch(/empty/);
    expect(bookslotTranslations("uk").admin.heroKickerHint).toMatch(/преміум/iu);
    expect(bookslotTranslations("uk").admin.heroKickerHint).not.toMatch(/сховати/u);
  });

  it("treats slogan like kicker and hint without empty-to-hide leftover", () => {
    expect(bookslotTranslations("en").admin.salonTaglineHint.toLowerCase()).not.toMatch(/empty/);
    expect(bookslotTranslations("cs").admin.salonTagline).toMatch(/Slogan/i);
  });
});

describe("bookslotTranslations owner copy translation", () => {
  it("exposes translation admin copy in every locale catalog", () => {
    for (const locale of APP_LOCALES) {
      const admin = bookslotTranslations(locale).admin;
      expect(admin.translating.length).toBeGreaterThan(0);
      expect(admin.translationPolicyTitle.length).toBeGreaterThan(0);
      expect(admin.translationPolicyBody.length).toBeGreaterThan(0);
      expect(admin.translationPolicyReplaceAuto.length).toBeGreaterThan(0);
      expect(admin.translationPolicyKeepManual.length).toBeGreaterThan(0);
      expect(admin.translationPolicyRemember.length).toBeGreaterThan(0);
      expect(admin.translations.length).toBeGreaterThan(0);
      expect(admin.translateAll.length).toBeGreaterThan(0);
      expect(admin.translateLocaleWorking).toContain("{locale}");
      expect(admin.translateLocaleWaitHint.length).toBeGreaterThan(0);
      expect(admin.translateLocaleElapsed).toContain("{seconds}");
      expect(admin.unsavedChangesTitle.length).toBeGreaterThan(0);
      expect(admin.unsavedChangesDiscard.length).toBeGreaterThan(0);
      expect(admin.translationInProgress.length).toBeGreaterThan(0);
      expect(admin.translationFailed.length).toBeGreaterThan(0);
      expect(admin.translationTimedOut.length).toBeGreaterThan(0);
      expect(admin.translationTimedOut).not.toMatch(/NANOSECONDS|TRANSLATION_FAILED/i);
    }
  });
});

describe("bookslotTranslations media upload copy", () => {
  const locales = ["cs", "en", "uk", "ru", "de", "fr", "es", "pl"] as const;

  it.each(locales)("has split hero and service photo format strings (%s)", (locale) => {
    const admin = bookslotTranslations(locale).admin;
    expect(admin.heroMediaFormatLimits).toEqual(expect.any(String));
    expect(admin.heroMediaFormatSuggested).toEqual(expect.any(String));
    expect(admin.resultPhotosFormatLimits).toEqual(expect.any(String));
    expect(admin.resultPhotosFormatSuggested).toEqual(expect.any(String));
    expect(admin.chooseMedia).toEqual(expect.any(String));
    expect(admin.logoFormatLimits).toEqual(expect.any(String));
    expect(admin.logoFormatSuggested).toEqual(expect.any(String));
  });
});

const AUTH_ALERT_KEYS = ["identifierPlaceholder"] as const;
const ADMIN_ALERT_KEYS = [
  "filterNew",
  "filterAll",
  "noNewReservations",
  "cancelBookingTitle",
  "cancelBookingBody",
  "cancelBookingKeep",
  "cancelBookingOnly",
  "cancelAndRemove",
] as const;
const ACCOUNT_PUSH_KEYS = [
  "pushEnableTitle",
  "pushEnableBody",
  "pushEnableAllow",
  "pushEnableLater",
  "pushEnabled",
  "pushEnableFailed",
  "pushIosHomeScreenTitle",
  "pushIosHomeScreenBody",
  "pushIosHomeScreenAction",
  "pushBrowserBlockedTitle",
  "pushBrowserBlockedBody",
  "pushDuckDuckGoBody",
] as const;

describe("bookslotTranslations signup phone booking alerts copy", () => {
  it("exposes non-empty auth, admin, and account keys for uk, en, cs, ru, de, fr", () => {
    for (const locale of ["uk", "en", "cs", "ru", "de", "fr"] as const) {
      const t = bookslotTranslations(locale);
      for (const key of AUTH_ALERT_KEYS) {
        expect(t.auth[key].trim().length, `${locale}.auth.${key}`).toBeGreaterThan(0);
      }
      expect(t.auth.identifierPlaceholder, `${locale}.auth.identifierPlaceholder`).not.toMatch(/\+420/);
      for (const key of ADMIN_ALERT_KEYS) {
        expect(t.admin[key].trim().length, `${locale}.admin.${key}`).toBeGreaterThan(0);
      }
      for (const key of ACCOUNT_PUSH_KEYS) {
        expect(t.account[key].trim().length, `${locale}.account.${key}`).toBeGreaterThan(0);
      }
      expect(t.account.pushIosHomeScreenBody, `${locale} ios body`).not.toMatch(/DuckDuckGo/i);
      expect(t.account.pushEnableBody, `${locale} enable body`).not.toMatch(/DuckDuckGo/i);
      expect(t.account.pushBrowserBlockedBody, `${locale} blocked body`).not.toMatch(/DuckDuckGo/i);
      expect(t.account.pushDuckDuckGoBody, `${locale} ddg body`).toMatch(/DuckDuckGo/);
    }
    const uk = bookslotTranslations("uk").account;
    expect(uk.pushEnableBody.toLowerCase()).toMatch(/резервац/);
    expect(uk.pushEnableTitle.toLowerCase()).toMatch(/сповіщен/);
    expect(uk.pushIosHomeScreenBody.toLowerCase()).not.toMatch(/duckduckgo/);
    expect(uk.pushEnableBody.toLowerCase()).not.toMatch(/duckduckgo/);
    expect(uk.pushBrowserBlockedBody.toLowerCase()).not.toMatch(/duckduckgo/);
    expect(uk.pushDuckDuckGoBody).toMatch(/DuckDuckGo/);
  });
});

describe("bookslotTranslations admin client consent", () => {
  it("includes staff attestation copy in every locale catalog", () => {
    expect(bookslotTranslations("en").admin.clientConsent).toBe(
      "I have this person’s permission to save their details.",
    );
    for (const locale of APP_LOCALES) {
      expect(
        bookslotTranslations(locale).admin.clientConsent.length,
        `${locale}.admin.clientConsent`,
      ).toBeGreaterThan(0);
    }
  });

  it("does not inherit EN or UK clientConsent for es, pt-BR, or pl", () => {
    const en = bookslotTranslations("en").admin.clientConsent;
    const uk = bookslotTranslations("uk").admin.clientConsent;
    const es = bookslotTranslations("es").admin.clientConsent;
    const ptBr = bookslotTranslations("pt-BR").admin.clientConsent;
    const pl = bookslotTranslations("pl").admin.clientConsent;
    expect(es).not.toBe(en);
    expect(ptBr).not.toBe(en);
    expect(ptBr).not.toBe(es);
    expect(pl).not.toBe(uk);
  });
});

describe("bookslotTranslations booking questions and time reserve", () => {
  it("includes time reserve and booking-question admin copy in every locale", () => {
    const keys = [
      "timeReserve",
      "timeReserveHint",
      "askBookingQuestions",
      "addBookingQuestion",
      "bookingQuestionRequired",
      "bookingAnswers",
      "pricingModeOptions",
      "pricingOptionPrompt",
      "addPricingOption",
    ] as const;
    for (const locale of APP_LOCALES) {
      const admin = bookslotTranslations(locale).admin;
      for (const key of keys) {
        expect(admin[key]?.length, `${locale}.admin.${key}`).toBeGreaterThan(0);
      }
    }
    const hint = bookslotTranslations("uk").admin.timeReserveHint;
    expect(hint).toContain("13:00");
    expect(hint).toContain("15:00");
  });
});

describe("bookslotTranslations booking lead days", () => {
  it("exposes booking horizon copy in every locale catalog", () => {
    for (const locale of APP_LOCALES) {
      const admin = bookslotTranslations(locale).admin;
      expect(admin.bookingLeadDays.length).toBeGreaterThan(0);
      expect(admin.bookingLeadDaysHint.length).toBeGreaterThan(0);
      expect(admin.bookingLeadWeekUnitOne.length).toBeGreaterThan(0);
      expect(admin.bookingLeadWeekUnitFew.length).toBeGreaterThan(0);
      expect(admin.bookingLeadWeekUnitOther.length).toBeGreaterThan(0);
      expect(admin.bookingLeadWeeksDecrease.length).toBeGreaterThan(0);
      expect(admin.bookingLeadWeeksIncrease.length).toBeGreaterThan(0);
      expect(admin.bookingLeadWeeksUntil).toContain("{date}");
    }
    expect(bookslotTranslations("uk").admin.bookingLeadDays).toMatch(/тижн/i);
    expect(bookslotTranslations("en").admin.bookingLeadWeekUnitOther.toLowerCase()).toMatch(/week/);
  });
});

describe("bookslotTranslations integrations", () => {
  const KEYS = [
    "integrationsTitle",
    "integrationsSubtitle",
    "integrationsGoogleTitle",
    "integrationsGoogleBlurb",
    "integrationsGoogleConnect",
    "integrationsGoogleConnected",
    "integrationsGoogleDisconnect",
    "integrationsGoogleDisconnectTitle",
    "integrationsGoogleDisconnectBody",
    "integrationsCaldavTitle",
    "integrationsCaldavBlurb",
    "integrationsCaldavServer",
    "integrationsCaldavUsername",
    "integrationsCaldavPassword",
    "integrationsCaldavGenerate",
    "integrationsCaldavRotate",
    "integrationsCaldavDisconnect",
    "integrationsCaldavDisconnectTitle",
    "integrationsCaldavDisconnectBody",
    "integrationsCaldavPasswordOnce",
    "integrationsCaldavSetupPrompt",
    "integrationsCaldavApple",
    "integrationsCaldavAndroid",
    "integrationsCaldavAppleStep1",
    "integrationsCaldavAppleStep2",
    "integrationsCaldavAppleStep3",
    "integrationsCaldavAndroidHint",
    "integrationsCaldavAndroidAlt",
    "integrationsTwoWayHint",
    "integrationsGoogleWhichCalendar",
    "integrationsGoogleError",
    "integrationsStatusConnected",
    "integrationsStatusDisconnected",
    "integrationsStatusReady",
    "integrationsStatusError",
    "integrationsCopy",
    "integrationsCopied",
    "integrationsBookingUrl",
    "calendarSync",
    "calendarSyncError",
  ] as const;

  it("exposes English, Ukrainian, and Czech calendar integration copy", () => {
    const en = bookslotTranslations("en").admin;
    expect(en.integrationsTitle).toBe("Integrations");
    expect(en.integrationsGoogleConnect).toBe("Connect Google Calendar");
    expect(en.integrationsGoogleConnect).not.toMatch(/Načítám/);
    expect(en.integrationsGoogleConnect).not.toMatch(/Integrace/);
    expect(en.integrationsTitle).not.toBe("Integrace");
    expect(en.integrationsGoogleConnected).toBe("Connected as {email}");
    expect(en.integrationsTwoWayHint).toBe(
      "Bookslot visits appear in the connected calendar. If you add your own event there, that time becomes busy and clients cannot book it. Changing a visit on your phone or in Google does not change Bookslot.",
    );
    expect(en.integrationsGoogleWhichCalendar).toMatch(/Bookslot calendar/);
    expect(en.integrationsCaldavAppleStep1).toMatch(/Settings → Calendar → Accounts/i);
    expect(en.integrationsCaldavBlurb).toMatch(/Apple/);
    expect(en.integrationsCaldavBlurb).not.toMatch(/iPhone/);
    expect(en.integrationsCaldavAndroidHint).toMatch(/Google Calendar/i);
    expect(en.integrationsCaldavAndroidAlt).toMatch(/already have what you need/i);
    expect(bookslotTranslations("uk").admin.integrationsTitle).toBe("Інтеграції");
    expect(bookslotTranslations("cs").admin.integrationsTitle).toBe("Integrace");
    const uk = bookslotTranslations("uk").admin;
    expect(uk.integrationsGoogleWhichCalendar).toMatch(/«Bookslot»/);
    expect(uk.integrationsTwoWayHint).toMatch(/зайнят/i);
    expect(uk.integrationsTwoWayHint).toMatch(/не змін/i);
    expect(uk.integrationsTwoWayHint).not.toMatch(/Busy/);
    expect(uk.integrationsTwoWayHint).not.toBe(en.integrationsTwoWayHint);
    expect(uk.integrationsCaldavAppleStep1).toMatch(/Параметри/);
    expect(uk.integrationsCaldavAppleStep1).not.toMatch(/Налаштування/);
    expect(uk.integrationsCaldavBlurb).toMatch(/Apple/);
    expect(uk.integrationsCaldavBlurb).not.toMatch(/iPhone/);
    expect(uk.integrationsCaldavAndroidHint).toMatch(/Google Календар/);
    expect(uk.integrationsCaldavAndroidAlt).toMatch(/усе потрібне вже тут/);
    expect(uk.integrationsGoogleDisconnectBody).toContain("\n– ");
    expect(uk.integrationsCaldavDisconnectBody).toContain("\n– ");
    expect(en.integrationsGoogleDisconnectBody).toContain("\n– ");
  });

  it("gives every locale unique Integrations copy", () => {
    const titles = APP_LOCALES.map((locale) => bookslotTranslations(locale).admin.integrationsTitle);
    expect(new Set(titles).size).toBe(APP_LOCALES.length);
    const hints = APP_LOCALES.map((locale) => bookslotTranslations(locale).admin.integrationsTwoWayHint);
    expect(new Set(hints).size).toBe(APP_LOCALES.length);
    for (const locale of APP_LOCALES) {
      const admin = bookslotTranslations(locale).admin;
      for (const key of KEYS) {
        expect(admin[key]?.trim().length, `${locale}.admin.${key}`).toBeGreaterThan(0);
      }
      if (locale !== "en") {
        expect(admin.integrationsGoogleConnect, locale).not.toBe(
          bookslotTranslations("en").admin.integrationsGoogleConnect,
        );
        expect(admin.integrationsTwoWayHint, locale).not.toBe(
          bookslotTranslations("en").admin.integrationsTwoWayHint,
        );
      }
    }
  });
});

describe("bookslotTranslations hero copy position", () => {
  it("exposes copy-position admin copy in every locale catalog", () => {
    for (const locale of APP_LOCALES) {
      const admin = bookslotTranslations(locale).admin;
      expect(admin.heroCopyPosition.length).toBeGreaterThan(0);
      expect(admin.heroCopyPositionHint.length).toBeGreaterThan(0);
      expect(admin.heroCopyPreset.length).toBeGreaterThan(0);
      expect(admin.heroFitTitle.length).toBeGreaterThan(0);
      expect(admin.heroFitContain.length).toBeGreaterThan(0);
      expect(admin.heroFitCover.length).toBeGreaterThan(0);
      expect(admin.heroFitHintContain.length).toBeGreaterThan(0);
      expect(admin.heroFitHintCover.length).toBeGreaterThan(0);
    }
  });
});
