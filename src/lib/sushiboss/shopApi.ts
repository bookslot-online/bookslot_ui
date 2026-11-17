import { pickLocalized } from "@/lib/sushiboss/catalogLocale"
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

/** Home page preview rows per category; category pages load the full catalog. */
export const HOME_CATALOG_PREVIEW_LIMIT = 6

export type ShopProductApi = {
    id: string
    category: string
    allCities: boolean
    cityIds?: string[]
    names: Record<string, string>
    allowedExtraOptionProductIds?: string[]
    descriptions?: Record<string, string>
    ingredients?: Record<string, string>
    setContent?: {
        items?: ShopSetCompositionItemApi[]
        chopsticksCount?: number | null
        sides?: { soy: number; ginger: number; wasabi: number } | null
        pieceCount?: number | null
    }
    weightGrams?: number | null
    priceCents: number
    compareAtCents?: number | null
    imagePath: string
    active: boolean
    /** Show “new product” badge on catalog image (top-right). */
    newProduct?: boolean
    sortOrder: number
    filterCategories?: string[]
    fullText?: string
    averageRating?: number | null
    reviewCount?: number
}

export type ShopSetCompositionItemApi = {
    productId?: string | null
    catalogKey?: string | null
    quantity?: number | null
    gift?: boolean
    names?: Record<string, string>
}

export type ShopProductReviewApi = {
    id: string
    productId: string
    authorLogin: string
    authorName: string
    rating: number
    text: string
    createdAt: string
    verifiedPurchase?: boolean
}

export async function fetchProductOptions(productId: string, cityId: string): Promise<ShopProductApi[]> {
    const u = new URL(`${API_BASE}/api/v1/shop/products/${encodeURIComponent(productId)}/options`)
    u.searchParams.set("city", cityId)
    const res = await fetch(u.toString(), { cache: "no-store" })
    if (!res.ok) {
        throw new Error(`Product options fetch failed: ${res.status}`)
    }
    return res.json()
}

export async function fetchShopProduct(productId: string, cityId: string): Promise<ShopProductApi | null> {
    const u = new URL(`${API_BASE}/api/v1/shop/products/${encodeURIComponent(productId)}`)
    u.searchParams.set("city", cityId)
    const res = await fetch(u.toString(), { cache: "no-store" })
    if (res.status === 404) return null
    if (!res.ok) {
        throw new Error(`Product fetch failed: ${res.status}`)
    }
    return res.json()
}

export async function fetchProductReviews(productId: string, limit = 100): Promise<ShopProductReviewApi[]> {
    const u = new URL(`${API_BASE}/api/v1/shop/reviews`)
    u.searchParams.set("productId", productId)
    u.searchParams.set("limit", String(limit))
    const res = await fetch(u.toString(), { cache: "no-store" })
    if (!res.ok) {
        throw new Error(`Product reviews fetch failed: ${res.status}`)
    }
    return res.json()
}

export type FetchShopCatalogOptions = {
    filter?: string | null
    search?: string
    sort?: string
}

export async function fetchShopCatalog(
    cityId: string,
    category: string,
    options: FetchShopCatalogOptions = {}
): Promise<ShopProductApi[]> {
    const u = new URL(`${API_BASE}/api/v1/shop/products`)
    u.searchParams.set("city", cityId)
    u.searchParams.set("category", category)
    if (options.filter) {
        u.searchParams.set("filter", options.filter)
    }
    const q = options.search?.trim()
    if (q) {
        u.searchParams.set("q", q)
    }
    if (options.sort && options.sort !== "featured") {
        u.searchParams.set("catalogSort", options.sort)
    }
    const res = await fetch(u.toString(), { cache: "no-store" })
    if (!res.ok) {
        throw new Error(`Catalog fetch failed: ${res.status}`)
    }
    return res.json()
}

export function productDisplayName(p: ShopProductApi, locale: string): string {
    return pickLocalized(p.names, locale) || p.id
}

export function pickLocalizedName(
    names: Record<string, string> | null | undefined,
    locale: string,
    fallback = ""
): string {
    return pickLocalized(names, locale) || fallback
}

export function formatCzkFromCents(cents: number): string {
    return Math.round(cents / 100).toLocaleString("cs-CZ") + " Kč"
}
