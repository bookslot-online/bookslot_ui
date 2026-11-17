import { isCollectOnDeliveryPayment } from "@/lib/sushiboss/shopPaymentMethods"

export type VenueOrderLineRemovableInput = {
    addedAfterPayment?: boolean
    addedAt?: unknown
    packedByVenue?: boolean
}

export type VenueOrderRemovableContext = {
    fulfillmentStatus: string
    paymentMethod?: string | null
    paymentStatus?: string | null
    lineCount: number
}

export function isVenueOrderLineRemovable(
    line: VenueOrderLineRemovableInput,
    order: VenueOrderRemovableContext
): boolean {
    if (order.lineCount <= 1) return false
    if (order.fulfillmentStatus !== "NEW" && order.fulfillmentStatus !== "PREPARING") return false
    if (order.fulfillmentStatus === "PREPARING" && line.packedByVenue) return false

    const cardPaid = order.paymentMethod === "CARD" && order.paymentStatus === "PAID"
    if (cardPaid) {
        return Boolean(line.addedAfterPayment) || line.addedAt != null
    }

    if (isCollectOnDeliveryPayment(order.paymentMethod) && order.paymentStatus === "UNPAID") {
        return true
    }

    return Boolean(line.addedAfterPayment) || line.addedAt != null
}
