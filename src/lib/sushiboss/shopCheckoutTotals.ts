/** Final amount due at checkout (subtotal + delivery − promo), never negative. */
export function shopOrderTotalCents(
    subtotalCents: number,
    deliveryFeeCents: number,
    discountCents = 0
): number {
    return Math.max(0, subtotalCents + deliveryFeeCents - discountCents)
}
