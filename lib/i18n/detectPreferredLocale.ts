import { parseAppLocale, type AppLocale } from "./locales";

export const PLATFORM_PICKER_LOCALES = ["uk", "en", "cs", "de", "fr"] as const;
export type PlatformPickerLocale = (typeof PLATFORM_PICKER_LOCALES)[number];

export const PLATFORM_LOCALE_NATIVE_NAMES: Record<PlatformPickerLocale, string> = {
  uk: "Українська",
  en: "English",
  cs: "Čeština",
  de: "Deutsch",
  fr: "Français",
};

function isPickerLocale(locale: AppLocale): locale is PlatformPickerLocale {
  return (PLATFORM_PICKER_LOCALES as readonly string[]).includes(locale);
}

function acceptLanguageTags(header: string | null | undefined): string[] {
  if (!header?.trim()) return [];
  return header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const qParam = params.find((p) => p.trim().startsWith("q="));
      const quality = qParam ? Number(qParam.trim().slice(2)) : 1;
      return { tag: tag?.trim() ?? "", quality: Number.isFinite(quality) ? quality : 0 };
    })
    .filter((entry) => entry.tag)
    .sort((a, b) => b.quality - a.quality)
    .map((entry) => entry.tag);
}

export function detectPreferredLocale(
  acceptLanguage: string | null | undefined,
  cookie: string | null | undefined,
  userLocale?: string | null,
): AppLocale {
  const fromUser = parseAppLocale(userLocale);
  if (fromUser) return fromUser;
  const fromCookie = parseAppLocale(cookie);
  if (fromCookie) return fromCookie;
  for (const tag of acceptLanguageTags(acceptLanguage)) {
    const parsed = parseAppLocale(tag);
    if (parsed && isPickerLocale(parsed)) return parsed;
  }
  return "uk";
}
