import { fetchJSON } from "@/lib/api"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

export type ShopPromoDiscountType = "FIXED_CENTS" | "PERCENT" | "FREE_DELIVERY"

export type PromoInvalidReason =
    | "NOT_FOUND"
    | "INACTIVE"
    | "EXPIRED"
    | "BELOW_MIN_SUBTOTAL"
    | "USAGE_CAP_REACHED"
    | "PER_CUSTOMER_CAP_REACHED"
    | "VENUE_NOT_APPLICABLE"

export type ValidatePromoCodeRequest = {
    code: string
    cityId: string
    branchId?: string
    subtotalCents: number
    deliveryFeeCents: number
}

export type ValidatePromoCodeResponse = {
    valid: boolean
    discountType?: ShopPromoDiscountType
    discountCents: number
    description?: string
    reason?: PromoInvalidReason
}

/**
 * Validates a promo code against a prospective order without applying it. Used for the live
 * checkout preview. Always returns 200 — invalid codes come back with `valid: false` + `reason`.
 */
export async function validatePromoCode(req: ValidatePromoCodeRequest): Promise<ValidatePromoCodeResponse> {
    return fetchJSON<ValidatePromoCodeResponse>(`${API_BASE}/api/v1/shop/promo-codes/validate`, {
        method: "POST",
        body: JSON.stringify(req),
    }, true)
}
