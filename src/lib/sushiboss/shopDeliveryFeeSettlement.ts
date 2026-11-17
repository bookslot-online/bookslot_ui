/** Mirrors server ShopDeliveryFeeSettlement for cashier preview. */
export function effectivePaidCents(paidAmountCents: number, cashRefundedToCustomerCents: number): number {
    return Math.max(0, paidAmountCents - Math.max(0, cashRefundedToCustomerCents))
}

export function cashCreditDueCents(
    paidAmountCents: number,
    cashRefundedToCustomerCents: number,
    totalCents: number
): number {
    return Math.max(0, effectivePaidCents(paidAmountCents, cashRefundedToCustomerCents) - Math.max(0, totalCents))
}

export function amountDueAfterFulfillmentChange(
    paidAmountCents: number,
    newTotalCents: number,
    cashRefundedToCustomerCents = 0
): number {
    return Math.max(0, Math.max(0, newTotalCents) - effectivePaidCents(paidAmountCents, cashRefundedToCustomerCents))
}

export function previewPromoDiscountCents(
    totals: { subtotalCents: number; deliveryFeeCents: number; discountCents?: number },
    newFeeCents: number
): number {
    const subtotal = totals.subtotalCents
    const oldFee = totals.deliveryFeeCents
    const discount = totals.discountCents ?? 0
    if (oldFee > 0 && discount === oldFee) {
        return Math.max(0, newFeeCents)
    }
    return Math.min(Math.max(0, discount), Math.max(0, subtotal + newFeeCents))
}
