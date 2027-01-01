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
  "alreadyInstalledHint",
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
  "safariBanner",
  "helpCta",
  "finishCta",
  "stepShareTitle",
  "stepShareBody",
  "stepIosSeeMoreTitle",
  "stepIosSeeMoreBody",
  "stepIosAddTitle",
  "stepIosAddBody",
  "stepIosConfirmTitle",
  "stepIosConfirmBody",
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
  "doneArtNotifyTitle",
  "doneArtNotifyDetail",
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
    expect(uk.stepShareTitle).toBe("Поширити");
    expect(uk.stepIosSeeMoreTitle).toBe("Переглянути ще");
    expect(uk.stepIosAddTitle).toBe("На Початковий екран");
    expect(uk.stepIosConfirmTitle).toBe("Додати");
    expect(uk.helpCta).toBe("Не виходить? Знайти в Google");
    expect(uk.safariBanner).toMatch(/Safari/);
    expect(uk.stepShareBody).toMatch(/bookslot\.online/);
    expect(uk.stepShareBody.toLowerCase()).not.toMatch(/квадрат зі стрілкою вгору/);
    expect(uk.stepAllowDeniedIosBody.toLowerCase()).not.toMatch(/натиснула/);
    expect(en.stepShareTitle).toBe("Share");
    expect(en.stepIosSeeMoreTitle).toBe("See More");
    expect(en.later).toBe("Later");
  });

  it("does not claim Safari-tab lock-screen alerts", () => {
    for (const locale of APP_LOCALES) {
      const copy = phoneSetupStrings(locale);
      // Canonical English warns "not from the Safari tab"; strip that so the regex
      // still catches claims that alerts work from a Safari tab.
      const blob = `${copy.stepIosConfirmBody} ${copy.doneBody} ${copy.stepAllowBody}`
        .toLowerCase()
        .replaceAll("not from the safari tab", "");
      expect(blob, locale).not.toMatch(/safari tab/);
    }
  });

  it("keeps pl different from uk and pt-BR different from es", () => {
    expect(phoneSetupStrings("pl").title).not.toBe(phoneSetupStrings("uk").title);
    expect(phoneSetupStrings("pt-BR").title).not.toBe(phoneSetupStrings("es").title);
  });

  it("tells Android users to open the icon, sign in, and allow notifications", () => {
    const uk = phoneSetupStrings("uk");
    const en = phoneSetupStrings("en");
    const ukClose = "Далі відкрий іконку Bookslot, увійди в кабінет і дозволь сповіщення.";
    const enClose = "Then open the Bookslot icon, sign in, and allow notifications.";
    expect(uk.stepIosConfirmBody).toContain(ukClose);
    expect(en.stepIosConfirmBody).toContain(enClose);
    expect(uk.stepAndroidConfirmBody).toContain(ukClose);
    expect(en.stepAndroidConfirmBody).toContain(enClose);
  });

  it("uses початковий екран on Ukrainian Done copy", () => {
    const uk = phoneSetupStrings("uk");
    expect(uk.doneBody).toMatch(/початковий екран/i);
    expect(uk.doneBody).not.toMatch(/Додому/);
  });

  it("frames the account card as a web-app guide", () => {
    const uk = phoneSetupStrings("uk");
    const en = phoneSetupStrings("en");
    expect(uk.accountCardBody).toMatch(/веб-додаток/i);
    expect(uk.accountCardBody).toMatch(/покроков/i);
    expect(en.accountCardBody).toMatch(/web app/i);
    expect(en.accountCardBody).toMatch(/step-by-step/i);
  });
});
