import { fetchJSON } from "@/lib/api"

export type BookingCheckoutResponse = {
    bookingId?: string
    orderId?: string
    stripeCheckoutUrl?: string | null
    paymentMethod?: string
}

export type BookingCheckoutLine = {
    productId: string
    quantity: number
    selectedOptions?: { groupId?: string; optionProductId: string; quantity?: number }[]
}

export type BookingCheckoutRequest = {
    cityId: string
    /** Selected branch (frontend-defined, e.g. ua_kyiv__podil); optional. */
    branchId?: string
    paymentMethod: string
    deliveryFeeCents: number
    deliveryAddress: unknown
    lines: BookingCheckoutLine[]
    checkoutLocale?: string
    deviceLocale?: string
    /** Optional promo code to validate and apply at checkout. */
    promoCode?: string
    /** Browser origin for Stripe return URLs (e.g. tunnel URL in dev). */
    returnOrigin?: string
    fulfillmentChannel?: "DELIVERY" | "PICKUP"
    /** ISO-8601 instant; omit for as-soon-as-possible. */
    desiredReadyAt?: string
}

export const BOOKINGS_CHECKOUT_PATH = "/api/v1/shop/bookings:checkout"

/** Generates a fresh idempotency key for one checkout attempt. */
export function newIdempotencyKey(): string {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
        return crypto.randomUUID()
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

/** Resolves the pending-order identifier from a checkout response, preferring the new bookingId. */
export function resolvePendingBookingId(order: BookingCheckoutResponse): string | undefined {
    return order.bookingId ?? order.orderId
}

/** POSTs a CARD checkout to the booking endpoint with an Idempotency-Key header. */
export async function placeBookingCheckout(
    apiBase: string,
    body: BookingCheckoutRequest,
    idempotencyKey: string
): Promise<BookingCheckoutResponse> {
    return fetchJSON<BookingCheckoutResponse>(`${apiBase}${BOOKINGS_CHECKOUT_PATH}`, {
        method: "POST",
        body: JSON.stringify(body),
        headers: { "Idempotency-Key": idempotencyKey },
    }, true)
}
