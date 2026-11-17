/**
 * Tracks a pending CARD (Stripe) checkout on the client.
 *
 * The cart is purely client-side (localStorage) and is normally cleared on the
 * order-complete page after Stripe redirects back with `session_id`. That
 * redirect is unreliable for delayed/async payments, so this marker lets the
 * cart page recover: when the user returns, it verifies the SPECIFIC order
 * (by id) and clears the cart once that order is paid.
 *
 * Matching by order id (not by cart items) avoids false positives where a user
 * pays for one order and later re-adds the same items without paying.
 */

const PENDING_CARD_CHECKOUT_KEY = "sushiboss_pending_card_checkout"

/** Max age (ms) after which a stale marker is ignored/removed. */
const PENDING_CHECKOUT_MAX_AGE_MS = 24 * 60 * 60 * 1000

export type PendingCardCheckout = {
    orderId: string
    createdAt: number
}

export function markPendingCardCheckout(orderId: string): void {
    if (typeof window === "undefined") return
    if (!orderId) return
    try {
        const marker: PendingCardCheckout = {
            orderId,
            createdAt: Date.now(),
        }
        localStorage.setItem(PENDING_CARD_CHECKOUT_KEY, JSON.stringify(marker))
    } catch {
        /* ignore quota / private mode */
    }
}

export function readPendingCardCheckout(): PendingCardCheckout | null {
    if (typeof window === "undefined") return null
    try {
        const raw = localStorage.getItem(PENDING_CARD_CHECKOUT_KEY)
        if (!raw) return null
        const parsed = JSON.parse(raw) as Partial<PendingCardCheckout>
        if (
            !parsed ||
            typeof parsed.createdAt !== "number" ||
            typeof parsed.orderId !== "string" ||
            !parsed.orderId
        ) {
            return null
        }
        return { orderId: parsed.orderId, createdAt: parsed.createdAt }
    } catch {
        return null
    }
}

export function clearPendingCardCheckout(): void {
    if (typeof window === "undefined") return
    try {
        localStorage.removeItem(PENDING_CARD_CHECKOUT_KEY)
    } catch {
        /* ignore */
    }
}

/** True when the marker is older than the max age and should be discarded. */
export function isPendingCardCheckoutStale(marker: PendingCardCheckout): boolean {
    return Date.now() - marker.createdAt > PENDING_CHECKOUT_MAX_AGE_MS
}

/**
 * True when the order with this id is present and paid. Precise match — no
 * item-based heuristics, so no false positives.
 */
export function pendingOrderIsPaid(
    marker: PendingCardCheckout,
    orders: { id: string; paymentStatus: string }[]
): boolean {
    const order = orders.find(o => o.id === marker.orderId)
    return Boolean(order && order.paymentStatus === "PAID")
}
