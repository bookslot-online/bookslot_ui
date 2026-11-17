import { describe, expect, it } from "vitest"
import { isCollectOnDeliveryPayment } from "./shopPaymentMethods"

describe("isCollectOnDeliveryPayment", () => {
    it("is true for cash and terminal", () => {
        expect(isCollectOnDeliveryPayment("CASH_ON_DELIVERY")).toBe(true)
        expect(isCollectOnDeliveryPayment("TERMINAL_ON_DELIVERY")).toBe(true)
    })

    it("is false for card and unknown", () => {
        expect(isCollectOnDeliveryPayment("CARD")).toBe(false)
        expect(isCollectOnDeliveryPayment(undefined)).toBe(false)
        expect(isCollectOnDeliveryPayment(null)).toBe(false)
        expect(isCollectOnDeliveryPayment("OTHER")).toBe(false)
    })
})
