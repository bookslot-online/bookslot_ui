import { describe, expect, it } from "vitest";
import { APP_LOCALES } from "./locales";
import { iosSafariArtCopy, type IosSafariArtCopy } from "./phone-setup-ios-art";
import { phoneSetupStrings } from "./phone-setup-strings";

const KEYS: (keyof IosSafariArtCopy)[] = [
  "share",
  "copy",
  "voiceSearch",
  "switchTabGroups",
  "moveToTabGroup",
  "closeTab",
  "seeMore",
  "showLess",
  "addToHome",
  "add",
  "openAsWebApp",
  "openAsWebAppHint",
  "options",
  "signIn",
  "emailOrPhone",
  "password",
  "airdrop",
  "messages",
  "mail",
  "notes",
  "addBookmarkFolder",
  "addToReadingList",
  "addBookmarkTo",
  "addToFavorites",
  "addToQuickNote",
  "findOnPage",
];

describe("iosSafariArtCopy", () => {
  it("has every chrome label in every locale", () => {
    for (const locale of APP_LOCALES) {
      const copy = iosSafariArtCopy(locale);
      for (const key of KEYS) {
        expect(copy[key].trim().length, `${locale}.${key}`).toBeGreaterThan(0);
      }
    }
  });

  it("matches iPhone step titles so the mock uses the same OS labels", () => {
    for (const locale of APP_LOCALES) {
      const art = iosSafariArtCopy(locale);
      const steps = phoneSetupStrings(locale);
      expect(art.share, locale).toBe(steps.stepShareTitle);
      expect(art.seeMore, locale).toBe(steps.stepIosSeeMoreTitle);
      expect(art.addToHome, locale).toBe(steps.stepIosAddTitle);
      expect(art.add, locale).toBe(steps.stepIosConfirmTitle);
    }
  });

  it("keeps German and English Safari chrome off Ukrainian screenshots", () => {
    expect(iosSafariArtCopy("de").share).toBe("Teilen");
    expect(iosSafariArtCopy("de").add).toBe("Hinzufügen");
    expect(iosSafariArtCopy("en").share).toBe("Share");
    expect(iosSafariArtCopy("uk").share).toBe("Поширити");
  });
});
