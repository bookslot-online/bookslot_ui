/** Collect-on-delivery methods share unlock + courier confirm rules with cash. */
export type ShopCollectOnDeliveryMethod = "CASH_ON_DELIVERY" | "TERMINAL_ON_DELIVERY"

export type ShopPaymentMethodId = "CARD" | ShopCollectOnDeliveryMethod

export function isCollectOnDeliveryPayment(method: string | undefined | null): boolean {
    return method === "CASH_ON_DELIVERY" || method === "TERMINAL_ON_DELIVERY"
}
