import { ApiRequestError } from "@/lib/api"
import type { ShopTranslations, VenueTranslations } from "@/lib/i18n/types"
import type { PromoInvalidReason } from "@/lib/sushiboss/shopPromoCode"

const PROMO_INVALID_REASONS: readonly PromoInvalidReason[] = [
    "NOT_FOUND",
    "INACTIVE",
    "EXPIRED",
    "BELOW_MIN_SUBTOTAL",
    "USAGE_CAP_REACHED",
    "PER_CUSTOMER_CAP_REACHED",
    "VENUE_NOT_APPLICABLE",
]

/** Normalizes API / legacy reason strings to a known {@link PromoInvalidReason}. */
export function normalizePromoInvalidReason(raw: unknown): PromoInvalidReason | null {
    if (raw == null) return null
    const normalized = String(raw).trim().toUpperCase()
    return (PROMO_INVALID_REASONS as readonly string[]).includes(normalized)
        ? (normalized as PromoInvalidReason)
        : null
}

type ShopPromoReasonMessages = Pick<
    ShopTranslations,
    | "cartPromoInvalid"
    | "cartPromoReasonNotFound"
    | "cartPromoReasonInactive"
    | "cartPromoReasonExpired"
    | "cartPromoReasonBelowMinSubtotal"
    | "cartPromoReasonUsageCapReached"
    | "cartPromoReasonPerCustomerCapReached"
    | "cartPromoReasonVenueNotApplicable"
>

type VenuePromoReasonMessages = Pick<
    VenueTranslations,
    | "createOrderPromoInvalid"
    | "createOrderPromoReasonNotFound"
    | "createOrderPromoReasonInactive"
    | "createOrderPromoReasonExpired"
    | "createOrderPromoReasonBelowMinSubtotal"
    | "createOrderPromoReasonUsageCapReached"
    | "createOrderPromoReasonPerCustomerCapReached"
    | "createOrderPromoReasonVenueNotApplicable"
>

export function shopPromoInvalidReasonMessage(
    reason: unknown,
    messages: ShopPromoReasonMessages
): string {
    switch (normalizePromoInvalidReason(reason)) {
        case "NOT_FOUND":
            return messages.cartPromoReasonNotFound
        case "INACTIVE":
            return messages.cartPromoReasonInactive
        case "EXPIRED":
            return messages.cartPromoReasonExpired
        case "BELOW_MIN_SUBTOTAL":
            return messages.cartPromoReasonBelowMinSubtotal
        case "USAGE_CAP_REACHED":
            return messages.cartPromoReasonUsageCapReached
        case "PER_CUSTOMER_CAP_REACHED":
            return messages.cartPromoReasonPerCustomerCapReached
        case "VENUE_NOT_APPLICABLE":
            return messages.cartPromoReasonVenueNotApplicable
        default:
            return messages.cartPromoInvalid
    }
}

/** Maps raw API error text from checkout/apply to a known promo invalid reason, if any. */
export function parsePromoInvalidReasonFromApiMessage(message: string): PromoInvalidReason | null {
    const trimmed = message.trim()
    if (!trimmed) return null

    const rejectedMatch = trimmed.match(/^Promo code rejected:\s*(.+)$/i)
    if (rejectedMatch) {
        return normalizePromoInvalidReason(rejectedMatch[1])
    }
    if (/^Promo code usage limit reached:/i.test(trimmed)) {
        return "USAGE_CAP_REACHED"
    }
    if (/^Invalid or inactive promo code:/i.test(trimmed)) {
        return "INACTIVE"
    }
    if (/^Promo code not applicable to this venue:/i.test(trimmed)) {
        return "VENUE_NOT_APPLICABLE"
    }
    return null
}

export function shopFulfillmentScheduleErrorMessage(
    raw: string,
    messages: Pick<
        ShopTranslations,
        | "cartFulfillmentReasonTooSoon"
        | "cartFulfillmentReasonTooFar"
        | "cartFulfillmentReasonOutsideHours"
        | "cartFulfillmentReasonNotAligned"
        | "cartFulfillmentReasonAddressRequired"
    >
): string | null {
    const match = raw.trim().match(/^Fulfillment schedule rejected:\s*(\w+)/i)
    if (!match) return null
    switch (match[1]) {
        case "SLOT_TOO_SOON":
            return messages.cartFulfillmentReasonTooSoon
        case "SLOT_TOO_FAR":
            return messages.cartFulfillmentReasonTooFar
        case "OUTSIDE_HOURS":
            return messages.cartFulfillmentReasonOutsideHours
        case "NOT_ALIGNED":
            return messages.cartFulfillmentReasonNotAligned
        case "DELIVERY_ADDRESS_REQUIRED":
            return messages.cartFulfillmentReasonAddressRequired
        default:
            return null
    }
}

export function resolveShopCheckoutErrorMessage(
    error: unknown,
    messages: ShopPromoReasonMessages,
    fallback: string,
    unexpectedMessage: string
): string {
    if (error instanceof ApiRequestError) {
        if (error.status === 400) {
            const promoReason = parsePromoInvalidReasonFromApiMessage(error.message)
            if (promoReason) {
                return shopPromoInvalidReasonMessage(promoReason, messages)
            }
            if (error.message.trim()) {
                return error.message
            }
        }
        if (error.status === 401) {
            return unexpectedMessage
        }
    }
    if (error instanceof Error) {
        if (error.message === "Unauthorized") {
            return unexpectedMessage
        }
        const promoReason = parsePromoInvalidReasonFromApiMessage(error.message)
        if (promoReason) {
            return shopPromoInvalidReasonMessage(promoReason, messages)
        }
        if (error.message.trim()) {
            return error.message
        }
    }
    return fallback
}

export function resolveVenueCheckoutErrorMessage(
    error: unknown,
    messages: VenuePromoReasonMessages,
    fallback: string
): string {
    if (error instanceof ApiRequestError) {
        if (error.status === 400) {
            const promoReason = parsePromoInvalidReasonFromApiMessage(error.message)
            if (promoReason) {
                return venuePromoInvalidReasonMessage(promoReason, messages)
            }
            if (error.message.trim()) {
                return error.message
            }
        }
    }
    if (error instanceof Error) {
        const promoReason = parsePromoInvalidReasonFromApiMessage(error.message)
        if (promoReason) {
            return venuePromoInvalidReasonMessage(promoReason, messages)
        }
        if (error.message.trim()) {
            return error.message
        }
    }
    return fallback
}

export function venuePromoInvalidReasonMessage(
    reason: unknown,
    messages: VenuePromoReasonMessages
): string {
    switch (normalizePromoInvalidReason(reason)) {
        case "NOT_FOUND":
            return messages.createOrderPromoReasonNotFound
        case "INACTIVE":
            return messages.createOrderPromoReasonInactive
        case "EXPIRED":
            return messages.createOrderPromoReasonExpired
        case "BELOW_MIN_SUBTOTAL":
            return messages.createOrderPromoReasonBelowMinSubtotal
        case "USAGE_CAP_REACHED":
            return messages.createOrderPromoReasonUsageCapReached
        case "PER_CUSTOMER_CAP_REACHED":
            return messages.createOrderPromoReasonPerCustomerCapReached
        case "VENUE_NOT_APPLICABLE":
            return messages.createOrderPromoReasonVenueNotApplicable
        default:
            return messages.createOrderPromoInvalid
    }
}
