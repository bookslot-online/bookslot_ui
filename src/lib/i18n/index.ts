/**
 * i18n System
 * Internationalization utilities and hooks
 */

import { uk } from "./translations/uk"
import { ru } from "./translations/ru"
import { en } from "./translations/en"
import { de } from "./translations/de"
import { fr } from "./translations/fr"
import { es } from "./translations/es"
import { ptBR } from "./translations/pt-BR"
import { cs } from "./translations/cs"
import { pl } from "./translations/pl"
import type { CountWordForms, Translations, Locale } from "./types"

const LOCALE_TO_BCP47: Record<Locale, string> = {
    uk: "uk-UA",
    ru: "ru-RU",
    en: "en-GB",
    de: "de-DE",
    fr: "fr-FR",
    es: "es-ES",
    "pt-BR": "pt-BR",
    cs: "cs-CZ",
    pl: "pl-PL",
}

/** BCP 47 tag for `Intl` formatters (dates, etc.) from app locale. */
export function localeToBcp47Tag(locale: Locale): string {
    return LOCALE_TO_BCP47[locale] ?? "en-GB"
}

/** `{n} {word}` with Slavic one/few/other (and English-style one/other). */
export function formatCountWord(locale: Locale, count: number, forms: CountWordForms): string {
    const category = new Intl.PluralRules(localeToBcp47Tag(locale)).select(count)
    const word = category === "one" ? forms.one : category === "few" ? forms.few : forms.other
    return `${count} ${word}`
}

const translations: Record<Locale, Translations> = {
    uk,
    ru,
    en,
    de,
    fr,
    es,
    "pt-BR": ptBR,
    cs,
    pl,
}

let currentLocale: Locale = "en" // Default to English for SSR consistency

export function normalizeLocale(input?: string | null): Locale | null {
    if (!input) return null

    const raw = input.trim()
    if (!raw) return null
    if (raw in translations) return raw as Locale

    const lowered = raw.toLowerCase()
    const normalized = lowered.replace("_", "-")

    if (normalized === "ua" || normalized === "uk-ua") return "uk"
    if (normalized === "ru-ru") return "ru"
    if (normalized === "en-us" || normalized === "en-gb") return "en"
    if (normalized === "pt-br") return "pt-BR"

    const base = normalized.split("-")[0]
    const baseMap: Record<string, Locale> = {
        uk: "uk",
        ru: "ru",
        en: "en",
        de: "de",
        fr: "fr",
        es: "es",
        pt: "pt-BR",
        cs: "cs",
        pl: "pl",
    }

    return baseMap[base] || null
}

/**
 * Detects user's preferred locale based on browser language and geolocation
 * Falls back to English if language is not supported
 */
function detectLocale(): Locale {
    if (typeof window === "undefined") return "en"
    
    // First, try to get stored locale
    const stored = localStorage.getItem("app_locale") as Locale | null
    if (stored && stored in translations) {
        return stored
    }
    
    // Try to get from user's database locale (if logged in) 
    try {
        const userLocale = localStorage.getItem("user_locale") as Locale | null
        if (userLocale && userLocale in translations) {
            return userLocale
        }
    } catch {}
    
    // Detect from browser language
    const browserLang = navigator.language || navigator.languages?.[0] || "en"
    const langParts = browserLang.split("-")
    const langCode = langParts[0].toLowerCase()
    const regionCode = langParts[1]?.toUpperCase()
    
    // Check for pt-BR specifically first
    if (langCode === "pt" && regionCode === "BR") {
        return "pt-BR"
    }
    
    // Map browser language to our locale
    const langMap: Record<string, Locale> = {
        uk: "uk",
        ru: "ru",
        en: "en",
        de: "de",
        fr: "fr",
        es: "es",
        pt: "pt-BR", // Default Portuguese to Brazilian
        cs: "cs",
        pl: "pl",
    }
    
    if (langCode in langMap) {
        return langMap[langCode]
    }
    
    // Default to English
    return "en"
}

export function setLocale(locale: Locale) {
    if (!(locale in translations)) {
        console.warn(`Locale ${locale} is not supported, falling back to en`)
        locale = "en"
    }
    
    // Only update if locale actually changed to avoid unnecessary re-renders and events
    const previousLocale = currentLocale
    const storedLocale = typeof window !== "undefined" ? localStorage.getItem("app_locale") : null
    if (typeof window !== "undefined") {
        // Always keep <html lang> aligned — SSR may have used Accept-Language (e.g. cs).
        document.documentElement.lang = locale
    }
    if (previousLocale === locale && storedLocale === locale) {
        return // No change needed
    }
    
    currentLocale = locale
    if (typeof window !== "undefined") {
        localStorage.setItem("app_locale", locale)
        // Also update user_locale for consistency
        localStorage.setItem("user_locale", locale)
        // Set cookie so server can read it
        document.cookie = `app_locale=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`
        // Only dispatch event if locale actually changed
        if (previousLocale !== locale || storedLocale !== locale) {
            window.dispatchEvent(new CustomEvent("locale:changed", { detail: { locale } }))
        }
    }
}

/**
 * Get locale from cookies (server-side)
 * This is used by server components to read the locale
 */
export function getLocaleFromCookies(cookieHeader?: string): Locale {
    if (!cookieHeader) return "en"
    const match = cookieHeader.match(/app_locale=([^;]+)/)
    if (match) {
        const normalized = normalizeLocale(match[1])
        if (normalized) {
            return normalized
        }
    }
    return "en"
}

export function getLocale(): Locale {
    if (typeof window === "undefined") {
        // On server, we can't read cookies directly here
        // This will be handled by server components using getLocaleFromCookies
        // Default to English for server-side rendering
        return "en"
    }
    const stored = localStorage.getItem("app_locale") as string | null
    const normalizedStored = normalizeLocale(stored)
    if (normalizedStored) {
        if (stored !== normalizedStored) {
            setLocale(normalizedStored)
        }
        return normalizedStored
    }
    // If no stored locale, detect it
    const detected = detectLocale()
    setLocale(detected) // Store the detected locale (also sets cookie)
    return detected
}

export function getTranslations(locale?: Locale): Translations {
    const targetLocale = locale || getLocale()
    return translations[targetLocale]
}

export function t<K extends keyof Translations>(key: K): Translations[K] {
    return getTranslations()[key]
}

/**
 * Translation function with string interpolation
 * Example: translate("common.save")
 */
export function translate(
    path: string,
    params?: Record<string, string | number>
): string {
    const keys = path.split(".")
    let value: unknown = getTranslations() as unknown as Record<string, unknown>

    for (const key of keys) {
        value = (value as Record<string, unknown>)?.[key]
        if (value === undefined) {
            console.warn(`Translation key not found: ${path}`)
            return path
        }
    }

    if (typeof value !== "string") {
        console.warn(`Translation value is not a string: ${path}`)
        return path
    }

    if (params) {
        return value.replace(/\{(\w+)\}/g, (match, key) => {
            return params[key]?.toString() ?? match
        })
    }

    return value
}

// Re-export types
export type { CountWordForms, Translations, Locale }

