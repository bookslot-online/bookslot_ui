import { fetchJSON } from "@/lib/api"
import type { ShopPromoDiscountType } from "@/lib/sushiboss/shopPromoCode"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"
const BASE = `${API_BASE}/api/v1/admin/shop/promo-codes`

export type ShopPromoCodeDTO = {
    id: string
    cityId: string
    branchId: string | null
    currency: string
    code: string
    discountType: ShopPromoDiscountType
    discountValue: number
    validFrom: string | null
    validUntil: string | null
    maxTotalUses: number | null
    maxUsesPerCustomer: number | null
    minSubtotalCents: number | null
    active: boolean
    totalUsesCount: number
    createdAt: string | null
    updatedAt: string | null
}

export type CreateShopPromoCodeRequest = {
    code: string
    /** Optional; ignored for venue staff (derived from their staff city). Required for global admins. */
    cityId?: string
    /** Optional specific branch within the city; null/blank means all branches of the city. */
    branchId?: string | null
    discountType: ShopPromoDiscountType
    discountValue: number
    validFrom?: string | null
    validUntil?: string | null
    maxTotalUses?: number | null
    maxUsesPerCustomer?: number | null
    minSubtotalCents?: number | null
    active?: boolean
}

export type UpdateShopPromoCodeRequest = CreateShopPromoCodeRequest

export async function listPromoCodes(): Promise<ShopPromoCodeDTO[]> {
    return fetchJSON<ShopPromoCodeDTO[]>(BASE, {}, true)
}

export async function getPromoCode(id: string): Promise<ShopPromoCodeDTO> {
    return fetchJSON<ShopPromoCodeDTO>(`${BASE}/${encodeURIComponent(id)}`, {}, true)
}

export async function createPromoCode(body: CreateShopPromoCodeRequest): Promise<ShopPromoCodeDTO> {
    return fetchJSON<ShopPromoCodeDTO>(BASE, {
        method: "POST",
        body: JSON.stringify(body),
    }, true)
}

export async function updatePromoCode(id: string, body: UpdateShopPromoCodeRequest): Promise<ShopPromoCodeDTO> {
    return fetchJSON<ShopPromoCodeDTO>(`${BASE}/${encodeURIComponent(id)}`, {
        method: "PUT",
        body: JSON.stringify(body),
    }, true)
}

export async function deletePromoCode(id: string): Promise<void> {
    await fetchJSON(`${BASE}/${encodeURIComponent(id)}`, { method: "DELETE" }, true)
}
