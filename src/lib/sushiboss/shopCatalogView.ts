import { productDisplayName, type ShopProductApi } from "@/lib/sushiboss/shopApi"
import { DEFAULT_CATALOG_SORT, type ShopCatalogSortId } from "@/lib/sushiboss/shopCatalogSort"
import type { Locale } from "@/lib/i18n/types"

/** Lowercase and strip punctuation so token search ignores «», quotes, etc. */
function normalizeSearchText(text: string): string {
    return text
        .toLowerCase()
        .replace(/[«»"'„“”‚‘’`´()[\]{}.,;:!?/\\|+–—]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
}

function tokenizeSearch(query: string): string[] {
    const normalized = normalizeSearchText(query)
    if (!normalized) return []
    return normalized.split(" ").filter(Boolean)
}

function searchHaystack(product: ShopProductApi): string {
    const parts: string[] = [product.id, product.id.replace(/_/g, " ")]
    if (product.fullText) {
        parts.push(product.fullText)
    }
    if (product.names) {
        parts.push(...Object.values(product.names))
    }
    return normalizeSearchText(parts.join(" "))
}

function matchesSearch(product: ShopProductApi, tokens: string[]): boolean {
    if (tokens.length === 0) return true
    const haystack = searchHaystack(product)
    return tokens.every(token => haystack.includes(token))
}

/**
 * Infer catalog display locale from what the user types in the search box.
 * Falls back to the app locale when the query is empty or ambiguous.
 *
 * Plain-ASCII input (e.g. Czech typed without diacritics like "uzene kure")
 * is treated as ambiguous and resolved to the app locale, since it cannot be
 * reliably distinguished from English. Only unambiguous signals — Cyrillic
 * script or language-specific diacritics — override the app locale.
 */
export function detectCatalogSearchLocale(query: string, fallback: Locale): Locale {
    const trimmed = query.trim()
    if (!trimmed) return fallback

    if (/[\u0400-\u04FF]/.test(trimmed)) return fallback === "ru" ? "ru" : "uk"
    if (/[ěščřžýáíéúůďťň]/i.test(trimmed)) return "cs"
    if (/[ąćęłńóśźż]/i.test(trimmed)) return "pl"
    if (/[äöüß]/i.test(trimmed)) return "de"
    if (/[ãõ]/i.test(trimmed)) return "pt-BR"
    if (/ñ/i.test(trimmed)) return "es"
    if (/[àâæçèêëïîôùûüÿœ]/i.test(trimmed)) return "fr"

    return fallback
}

function compareFeatured(a: ShopProductApi, b: ShopProductApi): number {
    const aNew = a.newProduct ? 0 : 1
    const bNew = b.newProduct ? 0 : 1
    if (aNew !== bNew) return aNew - bNew
    return a.sortOrder - b.sortOrder
}

function sortCatalogProducts(list: ShopProductApi[], sort: ShopCatalogSortId): void {
    switch (sort) {
        case "price_asc":
            list.sort((a, b) => a.priceCents - b.priceCents || a.sortOrder - b.sortOrder)
            break
        case "price_desc":
            list.sort((a, b) => b.priceCents - a.priceCents || a.sortOrder - b.sortOrder)
            break
        case "rating_desc":
            list.sort(
                (a, b) =>
                    (b.averageRating ?? 0) - (a.averageRating ?? 0) ||
                    (b.reviewCount ?? 0) - (a.reviewCount ?? 0) ||
                    a.sortOrder - b.sortOrder
            )
            break
        case "featured":
        default:
            list.sort(compareFeatured)
            break
    }
}

/** Client-side search + sort over a loaded category list (instant UI updates). */
export function applyCatalogView(
    products: ShopProductApi[],
    searchQuery: string,
    sort: ShopCatalogSortId = DEFAULT_CATALOG_SORT,
    locale: string
): ShopProductApi[] {
    const tokens = tokenizeSearch(searchQuery)
    const filtered = tokens.length === 0 ? products : products.filter(p => matchesSearch(p, tokens))
    const list = [...filtered]
    sortCatalogProducts(list, sort)
    return list
}

/**
 * Staff phone-order search helpers.
 *
 * Staff take orders by phone in any language and must not switch the app locale.
 * These helpers search across ALL product names (every locale at once),
 * ignore diacritics (so "kure" matches "kuře"), and tolerate single-character
 * typos (so "chiken" matches "chicken"). They are intentionally separate from
 * the public catalog search, which keeps its stricter behaviour.
 */

function stripDiacritics(text: string): string {
    return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
}

function normalizeLoose(text: string): string {
    return stripDiacritics(normalizeSearchText(text))
}

function tokenizeLoose(query: string): string[] {
    const normalized = normalizeLoose(query)
    return normalized ? normalized.split(" ").filter(Boolean) : []
}

/** All searchable text for a product, diacritics-stripped: id + every localized name. */
function staffHaystack(product: ShopProductApi): string {
    const parts: string[] = [product.id, product.id.replace(/_/g, " ")]
    if (product.fullText) parts.push(product.fullText)
    if (product.names) parts.push(...Object.values(product.names))
    return normalizeLoose(parts.join(" "))
}

/** True if `a` and `b` differ by at most one insert/delete/replace. */
function withinEditDistanceOne(a: string, b: string): boolean {
    if (a === b) return true
    const la = a.length
    const lb = b.length
    if (Math.abs(la - lb) > 1) return false
    let diff = 0
    let i = 0
    let j = 0
    while (i < la && j < lb) {
        if (a[i] === b[j]) {
            i++
            j++
            continue
        }
        if (++diff > 1) return false
        if (la === lb) {
            i++
            j++
        } else if (la > lb) {
            i++
        } else {
            j++
        }
    }
    return diff <= 1
}

function staffTokenMatches(token: string, haystack: string): boolean {
    if (haystack.includes(token)) return true
    // Typo tolerance only for non-trivial tokens, against whole haystack words.
    if (token.length < 4) return false
    for (const word of haystack.split(" ")) {
        if (word.length < 4) continue
        if (withinEditDistanceOne(token, word)) return true
    }
    return false
}

function staffMatches(product: ShopProductApi, tokens: string[]): boolean {
    if (tokens.length === 0) return true
    const haystack = staffHaystack(product)
    return tokens.every(token => staffTokenMatches(token, haystack))
}

/** Language-independent staff search across all product locales. */
export function staffSearchProducts(
    products: ShopProductApi[],
    query: string,
    sort: ShopCatalogSortId = DEFAULT_CATALOG_SORT
): ShopProductApi[] {
    const tokens = tokenizeLoose(query)
    const filtered = tokens.length === 0 ? products : products.filter(p => staffMatches(p, tokens))
    const list = [...filtered]
    sortCatalogProducts(list, sort)
    return list
}

/**
 * Pick the display locale whose product name actually matches the query
 * (diacritics-insensitive), so staff see the name in the language they typed.
 * Falls back to the app locale when the query is empty or nothing matches.
 */
export function staffDisplayLocaleForQuery(
    product: ShopProductApi,
    query: string,
    fallback: Locale
): Locale {
    const tokens = tokenizeLoose(query)
    if (tokens.length === 0 || !product.names) return fallback
    const entries = Object.entries(product.names) as [Locale, string][]
    for (const [loc, name] of entries) {
        const nameLoose = normalizeLoose(name)
        if (tokens.every(token => staffTokenMatches(token, nameLoose))) return loc
    }
    return fallback
}
