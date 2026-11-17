import type { ShopCityId } from "@/lib/i18n/types"

export type ShopLocationHoursProfile = "pragueBranch" | "ukraineBranch"

/** Unique storefront branch id (`sushiboss_branch` in localStorage). */
export type ShopBranchId = string

export type ShopBranch = {
    id: ShopBranchId
    cityId: ShopCityId
    /** Human-friendly branch label (e.g. "Praha – Holešovice"); falls back to {@link addressShort}. */
    name?: string
    phoneE164: string
    phoneDisplay: string
    email: string
    addressLine: string
    addressShort: string
    lat?: number
    lon?: number
    appleMapsUrl?: string
    openingHoursProfile?: ShopLocationHoursProfile
    callCenterPhoneE164?: string
    callCenterPhoneDisplay?: string
}
