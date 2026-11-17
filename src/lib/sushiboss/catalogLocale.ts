import { normalizeLocale, type Locale } from "@/lib/i18n"

const FALLBACK_LOCALES: Locale[] = ["en", "cs"]

/** Same chain as server CatalogLocales.pick: requested → en → cs → first non-blank. */
export function pickLocalized(
    names: Record<string, string> | null | undefined,
    locale: string
): string | null {
    if (!names) return null
    const loc = normalizeLocale(String(locale ?? "")) ?? "en"
    const exact = blankToNull(names[loc])
    if (exact) return exact
    for (const fb of FALLBACK_LOCALES) {
        const value = blankToNull(names[fb])
        if (value) return value
    }
    for (const value of Object.values(names)) {
        const nonBlank = blankToNull(value)
        if (nonBlank) return nonBlank
    }
    return null
}

function blankToNull(value: string | undefined): string | null {
    if (!value || !value.trim()) return null
    return value
}
