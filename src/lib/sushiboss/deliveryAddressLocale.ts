import type { Locale } from "@/lib/i18n/types"
import { defaultCountryForCity } from "@/lib/sushiboss/deliveryAddressApi"

/** Google Maps Places `language` parameter. */
export function mapsLanguageForLocale(locale: Locale): string {
    if (locale === "uk") return "uk"
    if (locale === "ru") return "ru"
    if (locale === "cs") return "cs"
    if (locale === "pl") return "pl"
    if (locale === "de") return "de"
    if (locale === "fr") return "fr"
    if (locale === "es") return "es"
    if (locale === "pt-BR") return "pt-BR"
    return "en"
}

export function countryBiasForCity(cityId: string): string {
    return defaultCountryForCity(cityId)
}

/** Default spoken/interface language for a branch: Czech branches → cs, Ukrainian → uk. */
export function defaultLocaleForCity(cityId: string): Locale {
    return cityId.startsWith("cz_") ? "cs" : "uk"
}
