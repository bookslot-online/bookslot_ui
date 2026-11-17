import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
    newIdempotencyKey,
    placeBookingCheckout,
    resolvePendingBookingId,
    type BookingCheckoutRequest,
} from "@/lib/sushiboss/bookingCheckout"

const API_BASE = "http://localhost:9999"

function sampleRequest(): BookingCheckoutRequest {
    return {
        cityId: "praha",
        paymentMethod: "CARD",
        deliveryFeeCents: 0,
        deliveryAddress: { line1: "Main 1" },
        lines: [{ productId: "p-1", quantity: 2 }],
        checkoutLocale: "cs",
        deviceLocale: "cs-CZ",
    }
}

describe("bookingCheckout", () => {
    let fetchMock: ReturnType<typeof vi.fn>

    beforeEach(() => {
        fetchMock = vi.fn()
        vi.stubGlobal("fetch", fetchMock)
    })
    afterEach(() => {
        vi.unstubAllGlobals()
        localStorage.clear()
    })

    it("placeBookingCheckout posts to /bookings:checkout with Idempotency-Key header", async () => {
        fetchMock.mockResolvedValue(
            new Response(JSON.stringify({ bookingId: "b-1", stripeCheckoutUrl: "https://stripe/x" }), {
                status: 200,
                headers: { "Content-Type": "application/json" },
            })
        )

        const res = await placeBookingCheckout(API_BASE, sampleRequest(), "key-1")

        expect(res.bookingId).toBe("b-1")
        expect(fetchMock).toHaveBeenCalledTimes(1)
        const [url, init] = fetchMock.mock.calls[0]
        expect(url).toBe(`${API_BASE}/api/v1/shop/bookings:checkout`)
        expect(init.method).toBe("POST")
        expect(init.headers["Idempotency-Key"]).toBe("key-1")
        const body = JSON.parse(init.body as string)
        expect(body.cityId).toBe("praha")
        expect(body.paymentMethod).toBe("CARD")
    })

    it("placeBookingCheckout sends the body as JSON string", async () => {
        fetchMock.mockResolvedValue(
            new Response(JSON.stringify({ bookingId: "b-2" }), {
                status: 200,
                headers: { "Content-Type": "application/json" },
            })
        )
        await placeBookingCheckout(API_BASE, sampleRequest(), "key-2")
        const init = fetchMock.mock.calls[0][1]
        expect(typeof init.body).toBe("string")
    })

    it("resolvePendingBookingId prefers bookingId over orderId", () => {
        expect(resolvePendingBookingId({ bookingId: "b-1", orderId: "o-1" })).toBe("b-1")
        expect(resolvePendingBookingId({ orderId: "o-1" })).toBe("o-1")
        expect(resolvePendingBookingId({})).toBeUndefined()
    })

    it("newIdempotencyKey returns a unique non-empty string each call", () => {
        const a = newIdempotencyKey()
        const b = newIdempotencyKey()
        expect(a).toBeTruthy()
        expect(b).toBeTruthy()
        expect(a).not.toBe(b)
    })
})
