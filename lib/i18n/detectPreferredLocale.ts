import { parseAppLocale, type AppLocale } from "./locales";

export const PLATFORM_PICKER_LOCALES = ["uk", "en", "cs", "de", "fr", "es", "pl", "pt-BR", "ru"] as const;
export type PlatformPickerLocale = (typeof PLATFORM_PICKER_LOCALES)[number];

export const PLATFORM_LOCALE_NATIVE_NAMES: Record<PlatformPickerLocale, string> = {
  uk: "Українська",
  ru: "Русский",
  en: "English",
  cs: "Čeština",
  de: "Deutsch",
  fr: "Français",
  es: "Español",
  pl: "Polski",
  "pt-BR": "Português",
};

export const PLATFORM_LOCALE_FLAGS: Record<PlatformPickerLocale, string> = {
  uk: "🇺🇦",
  ru: "🇷🇺",
  en: "🇬🇧",
  cs: "🇨🇿",
  de: "🇩🇪",
  fr: "🇫🇷",
  es: "🇪🇸",
  pl: "🇵🇱",
  "pt-BR": "🇧🇷",
};

export const PLATFORM_LOCALE_FLAG_MUTED: Partial<Record<PlatformPickerLocale, boolean>> = {
  ru: true,
};

export function platformPickerOptions(): {
  id: PlatformPickerLocale;
  name: string;
  flag: string;
  mutedFlag?: boolean;
}[] {
  return PLATFORM_PICKER_LOCALES.map((id) => ({
    id,
    name: PLATFORM_LOCALE_NATIVE_NAMES[id],
    flag: PLATFORM_LOCALE_FLAGS[id],
    ...(PLATFORM_LOCALE_FLAG_MUTED[id] ? { mutedFlag: true } : {}),
  }));
}

function isPickerLocale(locale: AppLocale): locale is PlatformPickerLocale {
  return (PLATFORM_PICKER_LOCALES as readonly string[]).includes(locale);
}

/** Exact picker UI ids only. Region tags like `uk-UA` are not a UI choice. */
export function parsePlatformPickerUiLocale(
  raw?: string | null,
): PlatformPickerLocale | null {
  if (!raw) return null;
  const t = raw.trim();
  if ((PLATFORM_PICKER_LOCALES as readonly string[]).includes(t)) {
    return t as PlatformPickerLocale;
  }
  return null;
}

/** Persist JWT/profile locale only when the cookie is empty and the value is a picker UI choice. */
export function persistAuthPickerLocale(
  authLocale: string | null | undefined,
  persist: (locale: PlatformPickerLocale) => void,
  existingCookie?: string | null,
): void {
  if (parseAppLocale(existingCookie)) return;
  const ui = parsePlatformPickerUiLocale(authLocale);
  if (ui) persist(ui);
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
  const fromCookie = parseAppLocale(cookie);
  if (fromCookie) return fromCookie;
  const fromUser = parsePlatformPickerUiLocale(userLocale);
  if (fromUser) return fromUser;
  for (const tag of acceptLanguageTags(acceptLanguage)) {
    const parsed = parseAppLocale(tag);
    if (parsed && isPickerLocale(parsed)) return parsed;
  }
  return "uk";
}
