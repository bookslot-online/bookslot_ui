import type { Locale } from "./types"
import { normalizeLocale } from "./index"

/** Languages shown in the shop header and profile language picker (9 fully localized locales). */
export const SHOP_LANGUAGE_OPTIONS: { id: Locale; label: string; shortLabel: string; flag: string }[] = [
    { id: "uk", label: "Українська", shortLabel: "UA", flag: "🇺🇦" },
    { id: "cs", label: "Čeština", shortLabel: "CS", flag: "🇨🇿" },
    { id: "ru", label: "Русский", shortLabel: "RU", flag: "🇷🇺" },
    { id: "pl", label: "Polski", shortLabel: "PL", flag: "🇵🇱" },
    { id: "en", label: "English", shortLabel: "EN", flag: "🇬🇧" },
    { id: "de", label: "Deutsch", shortLabel: "DE", flag: "🇩🇪" },
    { id: "fr", label: "Français", shortLabel: "FR", flag: "🇫🇷" },
    { id: "es", label: "Español", shortLabel: "ES", flag: "🇪🇸" },
    { id: "pt-BR", label: "Português", shortLabel: "PT", flag: "🇧🇷" },
]

export type ShopLanguageOption = (typeof SHOP_LANGUAGE_OPTIONS)[number]

/**
 * Per-locale display order for the language picker. The current locale is listed first,
 * followed by the most regionally relevant languages.
 */
const LOCALE_PRIORITY: Record<Locale, Locale[]> = {
    uk: ["uk", "en", "cs", "ru", "pl", "de", "fr", "es", "pt-BR"],
    ru: ["ru", "uk", "en", "cs", "pl", "de", "fr", "es", "pt-BR"],
    cs: ["cs", "uk", "en", "ru", "pl", "de", "fr", "es", "pt-BR"],
    pl: ["pl", "en", "cs", "ru", "uk", "de", "fr", "es", "pt-BR"],
    en: ["en", "uk", "cs", "ru", "pl", "de", "fr", "es", "pt-BR"],
    de: ["de", "en", "uk", "cs", "ru", "pl", "fr", "es", "pt-BR"],
    fr: ["fr", "en", "uk", "cs", "ru", "pl", "de", "es", "pt-BR"],
    es: ["es", "en", "uk", "cs", "ru", "pl", "de", "fr", "pt-BR"],
    "pt-BR": ["pt-BR", "en", "uk", "cs", "ru", "pl", "de", "fr", "es"],
}

/** Returns language options ordered by relevance for the given locale (current locale first). */
export function getOrderedLanguageOptions(currentLocale: Locale): ShopLanguageOption[] {
    const priority = LOCALE_PRIORITY[currentLocale] ?? LOCALE_PRIORITY.en
    return priority
        .map(id => SHOP_LANGUAGE_OPTIONS.find(opt => opt.id === id))
        .filter((opt): opt is ShopLanguageOption => opt != null)
}

/** Resolves a raw locale code (e.g. from an order) to its display option, or null if unknown. */
export function getShopLanguageOption(rawLocale?: string | null): ShopLanguageOption | null {
    const locale = normalizeLocale(rawLocale)
    if (!locale) return null
    return SHOP_LANGUAGE_OPTIONS.find(option => option.id === locale) ?? null
}
