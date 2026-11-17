import { type Locale } from "@/lib/i18n"

export type LanguageOption = { id: Locale; label: string }

export function getLanguageOptions(): LanguageOption[] {
    return [
        { id: "uk", label: "Українська" },
        { id: "en", label: "English" },
        { id: "de", label: "Deutsch" },
        { id: "fr", label: "Français" },
        { id: "cs", label: "Čeština" },
        { id: "ru", label: "Русский" },
        { id: "pl", label: "Polski" },
        { id: "es", label: "Español" },
        { id: "pt-BR", label: "Português" },
    ]
}

export function getTimezoneOptions(): string[] {
    try {
        if (typeof Intl !== "undefined" && "supportedValuesOf" in Intl) {
            return Intl.supportedValuesOf("timeZone").sort()
        }
    } catch {}
    return [
        "UTC",
        "Europe/Kyiv",
        "Europe/London",
        "Europe/Berlin",
        "Europe/Paris",
        "Europe/Madrid",
        "Europe/Rome",
        "Europe/Amsterdam",
        "Europe/Stockholm",
        "Europe/Warsaw",
        "Europe/Prague",
        "Europe/Budapest",
        "Europe/Athens",
        "Europe/Istanbul",
        "America/New_York",
        "America/Chicago",
        "America/Denver",
        "America/Los_Angeles",
        "America/Toronto",
        "America/Mexico_City",
        "America/Sao_Paulo",
        "America/Buenos_Aires",
        "Asia/Tokyo",
        "Asia/Shanghai",
        "Asia/Hong_Kong",
        "Asia/Singapore",
        "Asia/Dubai",
        "Asia/Kolkata",
        "Australia/Sydney",
        "Australia/Melbourne",
        "Pacific/Auckland",
    ]
}
