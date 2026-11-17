import { describe, expect, it } from "vitest";
import { normalizeAppLocale } from "./locales";
import {
  PLATFORM_PICKER_LOCALES,
  PLATFORM_LOCALE_NATIVE_NAMES,
  detectPreferredLocale,
  parsePlatformPickerUiLocale,
  persistAuthPickerLocale,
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

  it("lets the cookie win over a 2-letter userLocale", () => {
    expect(detectPreferredLocale("en", "uk", "cs")).toBe("uk");
    expect(detectPreferredLocale("fr", "en", "de")).toBe("en");
  });

  it("applies filtered 2-letter userLocale when there is no cookie", () => {
    expect(detectPreferredLocale("en", undefined, "cs")).toBe("cs");
    expect(detectPreferredLocale("fr", "", "de")).toBe("de");
  });

  it("ignores blank userLocale so the cookie still wins", () => {
    expect(detectPreferredLocale("fr", "en", "")).toBe("en");
    expect(detectPreferredLocale("fr", "en", undefined)).toBe("en");
  });

  it("does not treat region tags as an account UI locale override", () => {
    expect(detectPreferredLocale("en", "cs", "uk-UA")).toBe("cs");
    expect(detectPreferredLocale("de-DE,de;q=0.9", "fr", "en-US")).toBe("fr");
    expect(detectPreferredLocale("cs-CZ,cs;q=0.9", undefined, "uk-UA")).toBe("cs");
    expect(detectPreferredLocale("en-US,en;q=0.9", null, "en-US")).toBe("en");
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

describe("parsePlatformPickerUiLocale", () => {
  it("accepts only exact picker UI ids", () => {
    expect(parsePlatformPickerUiLocale("uk")).toBe("uk");
    expect(parsePlatformPickerUiLocale("en")).toBe("en");
    expect(parsePlatformPickerUiLocale("cs")).toBe("cs");
    expect(parsePlatformPickerUiLocale("de")).toBe("de");
    expect(parsePlatformPickerUiLocale("fr")).toBe("fr");
    expect(parsePlatformPickerUiLocale("uk-UA")).toBeNull();
    expect(parsePlatformPickerUiLocale("en-US")).toBeNull();
    expect(parsePlatformPickerUiLocale("cs-CZ")).toBeNull();
    expect(parsePlatformPickerUiLocale("pl")).toBeNull();
    expect(parsePlatformPickerUiLocale("")).toBeNull();
  });
});

describe("persistAuthPickerLocale", () => {
  it("leaves an existing picker cookie in place", () => {
    const persisted: string[] = [];
    persistAuthPickerLocale("uk", (locale) => persisted.push(locale), "cs");
    persistAuthPickerLocale("uk-UA", (locale) => persisted.push(locale), "de");
    persistAuthPickerLocale("fr", (locale) => persisted.push(locale), "en");
    expect(persisted).toEqual([]);
  });

  it("does not persist region profile tags when the cookie is empty", () => {
    const persisted: string[] = [];
    persistAuthPickerLocale("uk-UA", (locale) => persisted.push(locale), null);
    persistAuthPickerLocale("en-US", (locale) => persisted.push(locale), "");
    expect(persisted).toEqual([]);
  });

  it("persists a 2-letter JWT/profile locale when there is no cookie", () => {
    const persisted: string[] = [];
    persistAuthPickerLocale("fr", (locale) => persisted.push(locale), null);
    persistAuthPickerLocale("cs", (locale) => persisted.push(locale), undefined);
    expect(persisted).toEqual(["fr", "cs"]);
  });
});

describe("normalizeAppLocale", () => {
  it("defaults missing and unknown values to uk", () => {
    expect(normalizeAppLocale(undefined)).toBe("uk");
    expect(normalizeAppLocale(null)).toBe("uk");
    expect(normalizeAppLocale("xx")).toBe("uk");
  });
});
