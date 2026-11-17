export type RestorableFulfillmentStatus = "NEW" | "PREPARING" | "READY_FOR_PICKUP" | "OUT_FOR_DELIVERY"

export const RESTORABLE_FULFILLMENT_STATUSES: RestorableFulfillmentStatus[] = [
    "NEW",
    "PREPARING",
    "READY_FOR_PICKUP",
    "OUT_FOR_DELIVERY",
]
