import { describe, expect, it } from "vitest";
import { APP_LOCALES } from "./locales";
import { phoneSetupStrings, type PhoneSetupCopy } from "./phone-setup-strings";

const KEYS: (keyof PhoneSetupCopy)[] = [
  "title",
  "later",
  "back",
  "next",
  "doneCta",
  "pickTitle",
  "pickBody",
  "pickIphone",
  "pickAndroid",
  "switchToIphone",
  "switchToAndroid",
  "wrongIosTitle",
  "wrongIosBody",
  "wrongIosAction",
  "inAppIosTitle",
  "inAppIosBody",
  "inAppIosAction",
  "wrongAndroidTitle",
  "wrongAndroidBody",
  "wrongAndroidAction",
  "inAppAndroidTitle",
  "inAppAndroidBody",
  "inAppAndroidAction",
  "desktopHint",
  "iosNote",
  "stepShareTitle",
  "stepShareBody",
  "stepIosAddTitle",
  "stepIosAddBody",
  "stepIosConfirmTitle",
  "stepIosConfirmBody",
  "stepOpenIconTitle",
  "stepOpenIconBody",
  "stepAllowTitle",
  "stepAllowBody",
  "stepAllowCta",
  "stepAllowDesktopBody",
  "stepAllowDeniedIosBody",
  "stepAllowDeniedAndroidBody",
  "stepAndroidMenuTitle",
  "stepAndroidMenuBody",
  "stepAndroidAddTitle",
  "stepAndroidAddBody",
  "stepAndroidConfirmTitle",
  "stepAndroidConfirmBody",
  "doneTitle",
  "doneBody",
  "accountCardTitle",
  "accountCardBody",
  "accountCardCta",
  "stripShowSteps",
];

describe("phoneSetupStrings", () => {
  it("has every key non-empty in every locale", () => {
    for (const locale of APP_LOCALES) {
      const copy = phoneSetupStrings(locale);
      for (const key of KEYS) {
        expect(copy[key].trim().length, `${locale}.${key}`).toBeGreaterThan(0);
      }
    }
  });

  it("keeps Ukrainian as the quality bar and English independent", () => {
    const uk = phoneSetupStrings("uk");
    const en = phoneSetupStrings("en");
    expect(uk.title).toMatch(/телефон/i);
    expect(uk.pickTitle).toMatch(/телефон/i);
    expect(uk.switchToAndroid).toBe("В мене Android");
    expect(uk.switchToIphone).toBe("В мене iPhone");
    expect(uk.stepShareBody.toLowerCase()).toMatch(/квадрат/);
    expect(uk.stepOpenIconBody.toLowerCase()).toMatch(/значк/);
    expect(uk.stepOpenIconBody.toLowerCase()).not.toMatch(/вкладк[аи].*safari.*сповіщ/);
    expect(en.title.toLowerCase()).toMatch(/phone/);
    expect(en.stepShareBody.toLowerCase()).toMatch(/square/);
    expect(en.later).toBe("Later");
  });

  it("does not claim Safari-tab lock-screen alerts", () => {
    for (const locale of APP_LOCALES) {
      const copy = phoneSetupStrings(locale);
      // Canonical English warns "not from the Safari tab"; strip that so the regex
      // still catches claims that alerts work from a Safari tab.
      const blob = `${copy.stepOpenIconBody} ${copy.doneBody} ${copy.stepAllowBody} ${copy.iosNote}`
        .toLowerCase()
        .replaceAll("not from the safari tab", "");
      expect(blob, locale).not.toMatch(/safari tab/);
      expect(copy.stepOpenIconBody.toLowerCase(), locale).toMatch(/icon|значк|икон|ikon|símbolo|icone|icône|ícone/);
    }
  });

  it("keeps pl different from uk and pt-BR different from es", () => {
    expect(phoneSetupStrings("pl").title).not.toBe(phoneSetupStrings("uk").title);
    expect(phoneSetupStrings("pt-BR").title).not.toBe(phoneSetupStrings("es").title);
  });
});
