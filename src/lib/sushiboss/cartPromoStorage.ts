import type { ShopCityId } from "@/lib/i18n/types"

const CART_PROMO_STORAGE_KEY = "sushiboss_cart_promo_v1"

export type StoredCartPromo = {
    code: string
    cityId: ShopCityId
    branchId: string | null
}

export function readStoredCartPromo(): StoredCartPromo | null {
    if (typeof window === "undefined") return null
    try {
        const raw = localStorage.getItem(CART_PROMO_STORAGE_KEY)
        if (!raw) return null
        const parsed = JSON.parse(raw) as Partial<StoredCartPromo>
        const code = typeof parsed.code === "string" ? parsed.code.trim() : ""
        const cityId = typeof parsed.cityId === "string" ? parsed.cityId.trim() : ""
        if (!code || !cityId) return null
        const branchId =
            typeof parsed.branchId === "string" && parsed.branchId.trim()
                ? parsed.branchId.trim()
                : null
        return { code, cityId: cityId as ShopCityId, branchId }
    } catch {
        return null
    }
}

export function writeStoredCartPromo(promo: StoredCartPromo | null): void {
    if (typeof window === "undefined") return
    try {
        if (!promo) {
            localStorage.removeItem(CART_PROMO_STORAGE_KEY)
            return
        }
        localStorage.setItem(
            CART_PROMO_STORAGE_KEY,
            JSON.stringify({
                code: promo.code.trim().toUpperCase(),
                cityId: promo.cityId,
                branchId: promo.branchId,
            })
        )
    } catch {
        /* ignore quota / private mode */
    }
}
