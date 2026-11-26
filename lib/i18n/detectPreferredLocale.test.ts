import { describe, expect, it } from "vitest";
import { normalizeAppLocale } from "./locales";
import {
  PLATFORM_PICKER_LOCALES,
  PLATFORM_LOCALE_NATIVE_NAMES,
  PLATFORM_LOCALE_FLAGS,
  PLATFORM_LOCALE_FLAG_MUTED,
  detectPreferredLocale,
  parsePlatformPickerUiLocale,
  persistAuthPickerLocale,
  platformPickerOptions,
} from "./detectPreferredLocale";

describe("PLATFORM_PICKER_LOCALES", () => {
  it("lists picker locales with native names and flags", () => {
    expect(PLATFORM_PICKER_LOCALES).toEqual([
      "uk",
      "en",
      "cs",
      "de",
      "fr",
      "es",
      "pl",
      "pt-BR",
      "ru",
    ]);
    expect(PLATFORM_LOCALE_NATIVE_NAMES).toEqual({
      uk: "Українська",
      ru: "Русский",
      en: "English",
      cs: "Čeština",
      de: "Deutsch",
      fr: "Français",
      es: "Español",
      pl: "Polski",
      "pt-BR": "Português",
    });
    expect(PLATFORM_LOCALE_FLAGS).toEqual({
      uk: "🇺🇦",
      ru: "🇷🇺",
      en: "🇬🇧",
      cs: "🇨🇿",
      de: "🇩🇪",
      fr: "🇫🇷",
      es: "🇪🇸",
      pl: "🇵🇱",
      "pt-BR": "🇧🇷",
    });
  });

  it("builds picker options in catalog order", () => {
    expect(platformPickerOptions()).toEqual(
      PLATFORM_PICKER_LOCALES.map((id) => ({
        id,
        name: PLATFORM_LOCALE_NATIVE_NAMES[id],
        flag: PLATFORM_LOCALE_FLAGS[id],
        ...(PLATFORM_LOCALE_FLAG_MUTED[id] ? { mutedFlag: true } : {}),
      })),
    );
    expect(platformPickerOptions().at(-1)?.id).toBe("ru");
    expect(platformPickerOptions().find((opt) => opt.id === "ru")?.mutedFlag).toBe(true);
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

  it("applies filtered picker userLocale when there is no cookie", () => {
    expect(detectPreferredLocale("en", undefined, "cs")).toBe("cs");
    expect(detectPreferredLocale("fr", "", "de")).toBe("de");
    expect(detectPreferredLocale("en", undefined, "pl")).toBe("pl");
    expect(detectPreferredLocale("en", undefined, "pt-BR")).toBe("pt-BR");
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

  it("maps first-visit Accept-Language to picker locales", () => {
    expect(detectPreferredLocale("uk-UA,uk;q=0.9", undefined)).toBe("uk");
    expect(detectPreferredLocale("en-GB,en;q=0.8", null)).toBe("en");
    expect(detectPreferredLocale("cs-CZ,cs;q=0.9,en;q=0.8", null)).toBe("cs");
    expect(detectPreferredLocale("de-DE,de;q=0.9", null)).toBe("de");
    expect(detectPreferredLocale("fr-FR,fr;q=0.9", null)).toBe("fr");
    expect(detectPreferredLocale("es-ES,es;q=0.9", null)).toBe("es");
    expect(detectPreferredLocale("pl-PL,pl;q=0.9", null)).toBe("pl");
    expect(detectPreferredLocale("ru-RU,ru;q=0.9", null)).toBe("ru");
    expect(detectPreferredLocale("pt-BR,pt;q=0.9", null)).toBe("pt-BR");
    expect(detectPreferredLocale("pt-PT,pt;q=0.9", null)).toBe("pt-BR");
  });

  it("picks the highest-q picker locale from Accept-Language", () => {
    expect(detectPreferredLocale("ru-RU,ru;q=0.9,cs;q=0.8,en;q=0.7", null)).toBe("ru");
    expect(detectPreferredLocale("pl-PL,pl;q=0.9,cs;q=0.8,en;q=0.7", null)).toBe("pl");
  });

  it("defaults unknown first visits to uk", () => {
    expect(detectPreferredLocale("ru-RU,ru;q=0.9", null)).toBe("ru");
    expect(detectPreferredLocale(undefined, undefined)).toBe("uk");
    expect(detectPreferredLocale("", "")).toBe("uk");
    expect(detectPreferredLocale("xx-YY", "not-a-locale")).toBe("uk");
  });
});

describe("parsePlatformPickerUiLocale", () => {
  it("accepts only exact picker UI ids", () => {
    expect(parsePlatformPickerUiLocale("uk")).toBe("uk");
    expect(parsePlatformPickerUiLocale("es")).toBe("es");
    expect(parsePlatformPickerUiLocale("pl")).toBe("pl");
    expect(parsePlatformPickerUiLocale("pt-BR")).toBe("pt-BR");
    expect(parsePlatformPickerUiLocale("pt")).toBeNull();
    expect(parsePlatformPickerUiLocale("uk-UA")).toBeNull();
    expect(parsePlatformPickerUiLocale("en-US")).toBeNull();
    expect(parsePlatformPickerUiLocale("ru")).toBe("ru");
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

  it("persists a picker JWT/profile locale when there is no cookie", () => {
    const persisted: string[] = [];
    persistAuthPickerLocale("fr", (locale) => persisted.push(locale), null);
    persistAuthPickerLocale("pl", (locale) => persisted.push(locale), undefined);
    persistAuthPickerLocale("pt-BR", (locale) => persisted.push(locale), "");
    persistAuthPickerLocale("ru", (locale) => persisted.push(locale), null);
    expect(persisted).toEqual(["fr", "pl", "pt-BR", "ru"]);
  });
});

describe("normalizeAppLocale", () => {
  it("defaults missing and unknown values to uk", () => {
    expect(normalizeAppLocale(undefined)).toBe("uk");
    expect(normalizeAppLocale(null)).toBe("uk");
    expect(normalizeAppLocale("xx")).toBe("uk");
  });
});