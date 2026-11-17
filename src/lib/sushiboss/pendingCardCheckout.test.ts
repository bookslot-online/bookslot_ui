import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
    clearPendingCardCheckout,
    isPendingCardCheckoutStale,
    markPendingCardCheckout,
    pendingOrderIsPaid,
    readPendingCardCheckout,
} from "@/lib/sushiboss/pendingCardCheckout"

const STORAGE_KEY = "sushiboss_pending_card_checkout"

describe("pendingCardCheckout", () => {
    beforeEach(() => {
        localStorage.clear()
    })
    afterEach(() => {
        vi.useRealTimers()
    })

    it("markPendingCardCheckout writes a marker with orderId and createdAt", () => {
        markPendingCardCheckout("b-123")
        const raw = localStorage.getItem(STORAGE_KEY)
        expect(raw).not.toBeNull()
        const parsed = JSON.parse(raw as string)
        expect(parsed.orderId).toBe("b-123")
        expect(typeof parsed.createdAt).toBe("number")
    })

    it("markPendingCardCheckout ignores empty orderId", () => {
        markPendingCardCheckout("")
        expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
    })

    it("readPendingCardCheckout returns null when nothing stored", () => {
        expect(readPendingCardCheckout()).toBeNull()
    })

    it("readPendingCardCheckout returns null for malformed payload", () => {
        localStorage.setItem(STORAGE_KEY, "{not json")
        expect(readPendingCardCheckout()).toBeNull()
    })

    it("readPendingCardCheckout returns the marker when valid", () => {
        markPendingCardCheckout("b-1")
        const marker = readPendingCardCheckout()
        expect(marker?.orderId).toBe("b-1")
    })

    it("clearPendingCardCheckout removes the marker", () => {
        markPendingCardCheckout("b-1")
        clearPendingCardCheckout()
        expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
    })

    it("isPendingCardCheckoutStale returns true after 24h", () => {
        const marker = { orderId: "b-1", createdAt: Date.now() - 25 * 60 * 60 * 1000 }
        expect(isPendingCardCheckoutStale(marker)).toBe(true)
    })

    it("isPendingCardCheckoutStale returns false for a fresh marker", () => {
        const marker = { orderId: "b-1", createdAt: Date.now() }
        expect(isPendingCardCheckoutStale(marker)).toBe(false)
    })

    it("pendingOrderIsPaid returns true when the matching order is PAID", () => {
        const marker = { orderId: "b-1", createdAt: Date.now() }
        const orders = [
            { id: "b-2", paymentStatus: "PAID" },
            { id: "b-1", paymentStatus: "PAID" },
        ]
        expect(pendingOrderIsPaid(marker, orders)).toBe(true)
    })

    it("pendingOrderIsPaid returns false when the order is not paid", () => {
        const marker = { orderId: "b-1", createdAt: Date.now() }
        const orders = [{ id: "b-1", paymentStatus: "UNPAID" }]
        expect(pendingOrderIsPaid(marker, orders)).toBe(false)
    })

    it("pendingOrderIsPaid returns false when the order is absent", () => {
        const marker = { orderId: "b-1", createdAt: Date.now() }
        expect(pendingOrderIsPaid(marker, [{ id: "b-2", paymentStatus: "PAID" }])).toBe(false)
    })
})
