import { describe, expect, it } from "vitest";
import { normalizeAppLocale } from "./locales";
import {
  PLATFORM_PICKER_LOCALES,
  PLATFORM_LOCALE_NATIVE_NAMES,
  detectPreferredLocale,
} from "./detectPreferredLocale";

describe("PLATFORM_PICKER_LOCALES", () => {
  it("lists uk, en, cs, de, fr with native names", () => {
    expect(PLATFORM_PICKER_LOCALES).toEqual(["uk", "en", "cs", "de", "fr"]);
    expect(PLATFORM_LOCALE_NATIVE_NAMES.uk).toBe("Українська");
    expect(PLATFORM_LOCALE_NATIVE_NAMES.en).toBe("English");
    expect(PLATFORM_LOCALE_NATIVE_NAMES.cs).toBe("Čeština");
    expect(PLATFORM_LOCALE_NATIVE_NAMES.de).toBe("Deutsch");
    expect(PLATFORM_LOCALE_NATIVE_NAMES.fr).toBe("Français");
  });
});

describe("detectPreferredLocale", () => {
  it("lets the cookie win over Accept-Language", () => {
    expect(detectPreferredLocale("uk-UA,uk;q=0.9", "en")).toBe("en");
    expect(detectPreferredLocale("en-US,en;q=0.9", "cs")).toBe("cs");
  });

  it("lets userLocale win over the cookie when logged in", () => {
    expect(detectPreferredLocale("en", "uk", "cs")).toBe("cs");
    expect(detectPreferredLocale("fr", "en", "de")).toBe("de");
  });

  it("ignores blank userLocale so the cookie still wins", () => {
    expect(detectPreferredLocale("fr", "en", "")).toBe("en");
    expect(detectPreferredLocale("fr", "en", undefined)).toBe("en");
  });

  it("maps first-visit Accept-Language to uk/en/cs/de/fr", () => {
    expect(detectPreferredLocale("uk-UA,uk;q=0.9", undefined)).toBe("uk");
    expect(detectPreferredLocale("en-GB,en;q=0.8", null)).toBe("en");
    expect(detectPreferredLocale("cs-CZ,cs;q=0.9,en;q=0.8", null)).toBe("cs");
    expect(detectPreferredLocale("de-DE,de;q=0.9", null)).toBe("de");
    expect(detectPreferredLocale("fr-FR,fr;q=0.9", null)).toBe("fr");
  });

  it("picks the highest-q picker locale from Accept-Language", () => {
    expect(detectPreferredLocale("pl-PL,pl;q=0.9,cs;q=0.8,en;q=0.7", null)).toBe("cs");
  });

  it("defaults unknown first visits to uk", () => {
    expect(detectPreferredLocale("pl-PL,pl;q=0.9", null)).toBe("uk");
    expect(detectPreferredLocale("es-ES", undefined)).toBe("uk");
    expect(detectPreferredLocale(undefined, undefined)).toBe("uk");
    expect(detectPreferredLocale("", "")).toBe("uk");
    expect(detectPreferredLocale("xx-YY", "not-a-locale")).toBe("uk");
  });
});

describe("normalizeAppLocale", () => {
  it("defaults missing and unknown values to uk", () => {
    expect(normalizeAppLocale(undefined)).toBe("uk");
    expect(normalizeAppLocale(null)).toBe("uk");
    expect(normalizeAppLocale("xx")).toBe("uk");
  });
});
