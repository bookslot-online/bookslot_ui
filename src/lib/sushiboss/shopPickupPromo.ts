/** Legacy https://praha.sushiboss.cz/zaberi-sam-so-skidkoj-c89/ */
export const PICKUP_PROMO_SET_FILTER = "sets_pickup_promo" as const

export const PICKUP_PROMO_PRODUCT_IDS: readonly string[] = ["set_chillVibe1kg", "set_zaberySam"] as const

export function isPickupPromoProductId(productId: string): boolean {
    return (PICKUP_PROMO_PRODUCT_IDS as readonly string[]).includes(productId)
}

export function sortByPickupPromoDisplayOrder<T extends { id: string }>(items: T[]): T[] {
    const rank = new Map(PICKUP_PROMO_PRODUCT_IDS.map((id, i) => [id, i]))
    return [...items].sort((a, b) => {
        const ai = rank.get(a.id) ?? 999
        const bi = rank.get(b.id) ?? 999
        if (ai !== bi) return ai - bi
        return a.id.localeCompare(b.id)
    })
}
