import type { ProfileTranslations } from "@/lib/i18n/types"

/** Fallback when API sends an unknown enum: show words instead of SHOUTY_SNAKE_CASE. */
function humanizeApiToken(raw: string): string {
    const s = raw.trim()
    if (!s) return "—"
    return s
        .toLowerCase()
        .split("_")
        .map(part => (part ? part.charAt(0).toUpperCase() + part.slice(1) : ""))
        .join(" ")
}

/** Subset of profile strings used for shop order status labels (API enums → UI). */
export type ShopOrderProfileLabels = Pick<
    ProfileTranslations,
    | "ordersPayCard"
    | "ordersPayCash"
    | "ordersPayCashPickup"
    | "ordersPayTerminal"
    | "ordersPayTerminalPickup"
    | "ordersPayUnpaid"
    | "ordersPayPaid"
    | "ordersPayFailed"
    | "ordersPayRefunded"
    | "ordersFulfillmentNew"
    | "ordersFulfillmentPreparing"
    | "ordersFulfillmentReady"
    | "ordersFulfillmentOut"
    | "ordersFulfillmentDelivered"
    | "ordersFulfillmentCancelled"
>

export function shopPaymentMethodLabel(
    method: string | undefined | null,
    p: ShopOrderProfileLabels,
    channel?: string | null
): string {
    if (method == null || method === "") return "—"
    const pickup = channel === "PICKUP"
    if (method === "CARD") return p.ordersPayCard
    if (method === "CASH_ON_DELIVERY") return pickup ? p.ordersPayCashPickup : p.ordersPayCash
    if (method === "TERMINAL_ON_DELIVERY") return pickup ? p.ordersPayTerminalPickup : p.ordersPayTerminal
    return humanizeApiToken(method)
}

export function shopPaymentStatusLabel(status: string | undefined | null, p: ShopOrderProfileLabels): string {
    if (status == null || status === "") return "—"
    switch (status) {
        case "UNPAID":
            return p.ordersPayUnpaid
        case "PAID":
            return p.ordersPayPaid
        case "FAILED":
            return p.ordersPayFailed
        case "REFUNDED":
            return p.ordersPayRefunded
        default:
            return status
    }
}

export function shopFulfillmentLabel(status: string | undefined | null, p: ShopOrderProfileLabels): string {
    if (status == null || status === "") return "—"
    switch (status) {
        case "NEW":
            return p.ordersFulfillmentNew
        case "PREPARING":
            return p.ordersFulfillmentPreparing
        case "READY_FOR_PICKUP":
            return p.ordersFulfillmentReady
        case "OUT_FOR_DELIVERY":
            return p.ordersFulfillmentOut
        case "DELIVERED":
            return p.ordersFulfillmentDelivered
        case "CANCELLED":
            return p.ordersFulfillmentCancelled
        default:
            return humanizeApiToken(status)
    }
}
