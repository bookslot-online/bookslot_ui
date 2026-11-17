import {
    resolvePersistedFulfillment,
    type PersistedCartFulfillment,
    type ShopFulfillmentChannel,
    type ShopFulfillmentTiming,
} from "@/lib/sushiboss/shopFulfillmentSchedule"

const CART_FULFILLMENT_STORAGE_KEY = "sushiboss_cart_fulfillment_v1"
const YMD_RE = /^\d{4}-\d{2}-\d{2}$/
const HM_RE = /^\d{2}:\d{2}$/

function parseChannel(raw: unknown): ShopFulfillmentChannel | null {
    return raw === "PICKUP" || raw === "DELIVERY" ? raw : null
}

function parseTiming(raw: unknown): ShopFulfillmentTiming | null {
    return raw === "asap" || raw === "scheduled" ? raw : null
}

export function readStoredCartFulfillment(): PersistedCartFulfillment | null {
    if (typeof window === "undefined") return null
    try {
        const raw = localStorage.getItem(CART_FULFILLMENT_STORAGE_KEY)
        if (!raw) return null
        const parsed = JSON.parse(raw) as Partial<PersistedCartFulfillment>
        const channel = parseChannel(parsed.channel)
        const timing = parseTiming(parsed.timing)
        if (!channel || !timing) return null
        const ymd = typeof parsed.ymd === "string" && YMD_RE.test(parsed.ymd) ? parsed.ymd : null
        const hm = typeof parsed.hm === "string" && HM_RE.test(parsed.hm) ? parsed.hm : null
        return { channel, timing, ymd, hm }
    } catch {
        return null
    }
}

export function writeStoredCartFulfillment(value: PersistedCartFulfillment | null): void {
    if (typeof window === "undefined") return
    try {
        if (!value) {
            localStorage.removeItem(CART_FULFILLMENT_STORAGE_KEY)
            return
        }
        localStorage.setItem(
            CART_FULFILLMENT_STORAGE_KEY,
            JSON.stringify({
                channel: value.channel,
                timing: value.timing,
                ymd: value.timing === "scheduled" ? value.ymd : null,
                hm: value.timing === "scheduled" ? value.hm : null,
            })
        )
        window.dispatchEvent(new CustomEvent("sushiboss:cart-fulfillment-changed"))
    } catch {
        /* ignore quota / private mode */
    }
}

export function restoreStoredCartFulfillment(cityId: string): PersistedCartFulfillment {
    return resolvePersistedFulfillment(readStoredCartFulfillment(), cityId)
}
