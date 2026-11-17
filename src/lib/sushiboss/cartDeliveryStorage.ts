import {
    deliveryAddressFingerprint,
    hasSavedStructuredAddress,
    normalizeDeliveryPayload,
    type DeliveryAddressPayload,
} from "@/lib/sushiboss/deliveryAddressApi"

const CART_DELIVERY_STORAGE_KEY = "sushiboss_cart_delivery_v1"

export function readStoredCartDelivery(): DeliveryAddressPayload | null {
    if (typeof window === "undefined") return null
    try {
        const raw = localStorage.getItem(CART_DELIVERY_STORAGE_KEY)
        if (!raw) return null
        const parsed = JSON.parse(raw) as Partial<DeliveryAddressPayload>
        const normalized = normalizeDeliveryPayload(parsed)
        return hasSavedStructuredAddress(normalized) ? normalized : null
    } catch {
        return null
    }
}

export function writeStoredCartDelivery(address: DeliveryAddressPayload | null): void {
    if (typeof window === "undefined") return
    try {
        if (!address || !hasSavedStructuredAddress(address)) {
            localStorage.removeItem(CART_DELIVERY_STORAGE_KEY)
            return
        }
        localStorage.setItem(CART_DELIVERY_STORAGE_KEY, JSON.stringify(normalizeDeliveryPayload(address)))
    } catch {
        /* ignore quota / private mode */
    }
}

export function storedDeliveryMatches(a: DeliveryAddressPayload, b: DeliveryAddressPayload): boolean {
    return deliveryAddressFingerprint(a) === deliveryAddressFingerprint(b)
}
