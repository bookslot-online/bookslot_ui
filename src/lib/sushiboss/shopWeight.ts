import { normalizeLocale, type Locale } from "@/lib/i18n"
import type { ShopProductApi } from "@/lib/sushiboss/shopApi"

/** Legacy sync used 20 g as a placeholder for set weight — ignore it. */
const PLACEHOLDER_SET_WEIGHT_GRAMS = 20

/** Parse "1,3 кг" / "1.3 kg" from a product title. */
export function parseWeightGramsFromProductName(name: string): number | null {
    const kgMatch = name.match(/(\d+[,.]?\d*)\s*(kg|кг)\b/i)
    if (kgMatch) {
        const value = Number(kgMatch[1].replace(",", "."))
        if (Number.isFinite(value) && value > 0) return Math.round(value * 1000)
    }
    const gMatch = name.match(/(\d+)\s*(g|г)\b/i)
    if (gMatch) {
        const value = Number(gMatch[1])
        if (Number.isFinite(value) && value > 0) return value
    }
    return null
}

export function resolveProductWeightGrams(product: ShopProductApi, displayName: string): number | null {
    const raw = product.weightGrams
    if (raw != null && raw > PLACEHOLDER_SET_WEIGHT_GRAMS) return raw
    if (product.category === "sets" || product.setContent) {
        return parseWeightGramsFromProductName(displayName) ?? null
    }
    return raw ?? null
}

function formatKgFromGrams(grams: number, decimalSep: string): string {
    const kg = grams / 1000
    const [intPart, fracPart = ""] = kg.toFixed(3).split(".")
    const trimmedFrac = fracPart.replace(/0+$/, "")
    if (!trimmedFrac) return intPart
    return `${intPart}${decimalSep}${trimmedFrac}`
}

export function formatShopWeightGrams(grams: number, locale: string): string {
    const loc: Locale = normalizeLocale(locale) ?? "en"
    const decimalSep = loc === "cs" || loc === "uk" || loc === "ru" || loc === "pl" ? "," : "."

    if (grams >= 1000) {
        const value = formatKgFromGrams(grams, decimalSep)
        const unit = loc === "uk" || loc === "ru" ? "кг" : "kg"
        return `${value} ${unit}`
    }

    const unit = loc === "uk" || loc === "ru" ? "гр." : "g"
    return `${grams} ${unit}`
}
