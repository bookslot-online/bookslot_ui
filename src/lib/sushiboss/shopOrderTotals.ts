/** Order totals snapshot returned on shop order APIs. */
export type ShopOrderTotalsApi = {
    subtotalCents: number
    deliveryFeeCents: number
    /** Promo discount in minor currency units; 0 when none. */
    discountCents?: number
    /** Applied promo code snapshot, if any. */
    promoCode?: string | null
    promoCodeId?: string | null
    totalCents: number
}

export function orderHasPromoDiscount(totals: ShopOrderTotalsApi | null | undefined): boolean {
    if (!totals) return false
    if ((totals.discountCents ?? 0) > 0) return true
    return Boolean(totals.promoCode?.trim())
}
