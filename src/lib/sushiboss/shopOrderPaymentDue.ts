import { isCollectOnDeliveryPayment } from "@/lib/sushiboss/shopPaymentMethods"

export type ShopOrderPaymentDueInput = {
    paymentMethod?: string | null
    paymentStatus?: string | null
    paidAmountCents?: number | null
    cashRefundedToCustomerCents?: number | null
    cashCreditDueCents?: number | null
    totals?: { totalCents: number } | null
    cashTenderedCents?: number | null
    surchargeDueAtDelivery?: boolean
    surchargeCollectedAt?: string | null
}

export function orderTotalCents(order: ShopOrderPaymentDueInput): number {
    return order.totals?.totalCents ?? 0
}

/** Card checkout amount already paid online (snapshot at Stripe confirmation). */
export function orderPaidOnlineCents(order: ShopOrderPaymentDueInput): number {
    return Math.max(0, order.paidAmountCents ?? 0)
}

export function orderCashRefundedToCustomerCents(order: ShopOrderPaymentDueInput): number {
    return Math.max(0, order.cashRefundedToCustomerCents ?? 0)
}

export function orderEffectivePaidCents(order: ShopOrderPaymentDueInput): number {
    return Math.max(0, orderPaidOnlineCents(order) - orderCashRefundedToCustomerCents(order))
}

/** Extra amount to collect at the door after a card-paid order was amended. */
export function orderCardSurchargeDueCents(order: ShopOrderPaymentDueInput): number {
    if (order.paymentMethod !== "CARD" || order.paymentStatus !== "PAID") return 0
    const total = orderTotalCents(order)
    return Math.max(0, total - orderEffectivePaidCents(order))
}

export function orderHasCardSurchargeDue(order: ShopOrderPaymentDueInput): boolean {
    return orderCardSurchargeDueCents(order) > 0 && !order.surchargeCollectedAt
}

/** Unused card overpay to hand back in cash (typically delivery after switching to pickup). */
export function orderCashCreditDueCents(order: ShopOrderPaymentDueInput): number {
    if (order.paymentMethod !== "CARD" || order.paymentStatus !== "PAID") return 0
    if (order.cashCreditDueCents != null) return Math.max(0, order.cashCreditDueCents)
    return Math.max(0, orderEffectivePaidCents(order) - orderTotalCents(order))
}

/** Full amount courier must collect for cash / terminal on delivery. */
export function orderCollectOnDeliveryDueCents(order: ShopOrderPaymentDueInput): number {
    if (!isCollectOnDeliveryPayment(order.paymentMethod) || order.paymentStatus === "PAID") {
        return 0
    }
    return orderTotalCents(order)
}

export function orderNeedsCollectionAtDelivery(order: ShopOrderPaymentDueInput): boolean {
    return orderHasCardSurchargeDue(order) || orderCollectOnDeliveryDueCents(order) > 0
}

export function orderCollectionDueCents(order: ShopOrderPaymentDueInput): number {
    if (orderHasCardSurchargeDue(order)) return orderCardSurchargeDueCents(order)
    return orderCollectOnDeliveryDueCents(order)
}

export function orderCashTenderedInsufficient(order: ShopOrderPaymentDueInput): boolean {
    if (order.paymentMethod !== "CASH_ON_DELIVERY" || order.paymentStatus === "PAID") return false
    const tendered = order.cashTenderedCents
    if (tendered == null) return false
    return tendered < orderTotalCents(order)
}

/** Per-line “due at delivery” badges only while a card surcharge is still outstanding. */
export function orderItemDueBadgesActive(order: ShopOrderPaymentDueInput): boolean {
    return orderHasCardSurchargeDue(order)
}

export type ShopOrderLineOptionDueInput = {
    optionId?: string
    optionNameSnapshot?: string
    quantity?: number
    addedAfterPayment?: boolean
}

export type ShopOrderLineDueInput = {
    addedAfterPayment?: boolean
    selectedOptions?: ShopOrderLineOptionDueInput[] | null
}

export function orderLineMarkedAddedAfterPayment(line: ShopOrderLineDueInput): boolean {
    if (line.addedAfterPayment) return true
    return (line.selectedOptions ?? []).some((o) => Boolean(o.optionId) && o.addedAfterPayment)
}

export function orderAddedAfterPaymentCount(lines: ShopOrderLineDueInput[]): number {
    return lines.filter(orderLineMarkedAddedAfterPayment).length
}
