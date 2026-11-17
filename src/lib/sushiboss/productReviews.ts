import { getTranslations, localeToBcp47Tag, normalizeLocale } from "@/lib/i18n"
import type { Locale, ProductReviewTranslations } from "@/lib/i18n/types"
import type { ShopProductReviewApi } from "@/lib/sushiboss/shopApi"

export type { ProductReviewTranslations }

export type ProductReviewFilters = {
    newest: boolean
    best: boolean
    worst: boolean
    verifiedOnly: boolean
}

export const DEFAULT_PRODUCT_REVIEW_FILTERS: ProductReviewFilters = {
    newest: true,
    best: false,
    worst: false,
    verifiedOnly: false,
}

export function toggleProductReviewFilter(
    current: ProductReviewFilters,
    key: keyof ProductReviewFilters
): ProductReviewFilters {
    const next = { ...current, [key]: !current[key] }
    if (key === "best" && next.best) {
        next.worst = false
    }
    if (key === "worst" && next.worst) {
        next.best = false
    }
    return next
}

export function dedupeProductReviews(reviews: ShopProductReviewApi[]): ShopProductReviewApi[] {
    const seen = new Set<string>()
    return reviews.filter(review => {
        if (seen.has(review.id)) return false
        seen.add(review.id)
        return true
    })
}

export function averageProductReviewRating(reviews: ShopProductReviewApi[]): number {
    if (reviews.length < 1) return 0
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0)
    return Math.round((sum / reviews.length) * 10) / 10
}

export function filterAndSortProductReviews(
    reviews: ShopProductReviewApi[],
    filters: ProductReviewFilters
): ShopProductReviewApi[] {
    let list = [...reviews]
    if (filters.verifiedOnly) {
        list = list.filter(review => review.verifiedPurchase === true)
    }
    if (filters.best) {
        return list.sort(
            (a, b) =>
                b.rating - a.rating ||
                new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
    }
    if (filters.worst) {
        return list.sort(
            (a, b) =>
                a.rating - b.rating ||
                new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
    }
    if (filters.newest) {
        return list.sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
    }
    return list
}

export function formatProductReviewDate(createdAt: string, locale: Locale): string {
    const date = new Date(createdAt)
    return date.toLocaleDateString(localeToBcp47Tag(locale), {
        day: "numeric",
        month: "short",
        year: "numeric",
    })
}

export function productReviewLabels(locale: string): ProductReviewTranslations {
    const loc = normalizeLocale(locale) ?? "en"
    return getTranslations(loc).shop.productReviews
}

export function formatReviewRatingAria(
    template: string,
    value: number,
    max: number = 5
): string {
    return template.replace("{value}", String(value)).replace("{max}", String(max))
}

export function profileReviewAuthorName(user: {
    firstName?: string | null
    lastName?: string | null
    login?: string | null
}): string {
    const full = `${user.firstName?.trim() ?? ""} ${user.lastName?.trim() ?? ""}`.trim()
    return full || user.login?.trim() || ""
}
