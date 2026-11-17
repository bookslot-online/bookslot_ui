import type { ShopCityId } from "@/lib/i18n/types"
import { UKRAINE_SHOP_CITY_IDS } from "@/lib/i18n/types"
import type { ShopTranslations } from "@/lib/i18n/types"
import type { LocationHoursProfile } from "@/lib/i18n/types"
import type { ShopBranch, ShopBranchId } from "@/lib/sushiboss/shopBranchTypes"
import { UA_SHOP_BRANCHES } from "@/lib/sushiboss/shopLocationsUa"

export type { ShopBranch, ShopBranchId, ShopLocationHoursProfile } from "@/lib/sushiboss/shopBranchTypes"

const CZ_SHOP_BRANCHES: ShopBranch[] = [
    {
        id: "cz_praha_holesovice",
        cityId: "cz_praha",
        name: "Praha – Holešovice",
        phoneE164: "+420720510590",
        phoneDisplay: "+420 720 510 590",
        email: "sushibosspr@gmail.com",
        addressLine: "Kamenická 626/38, Praha 7 – Holešovice",
        addressShort: "Kamenická 626/38",
        lat: 50.09996,
        lon: 14.44684,
        appleMapsUrl:
            "https://maps.apple.com/place?address=Kamenická+626%2F38%2C+170+00+Prague+7%2C+Чехія&coordinate=50.101203%2C14.426897&name=Kamenická+626%2F38",
        openingHoursProfile: "pragueBranch",
    },
    {
        id: "cz_praha_vrsovice",
        cityId: "cz_praha",
        name: "Praha – Vršovice",
        phoneE164: "+420602510055",
        phoneDisplay: "+420 602 510 055",
        email: "sushibosspr@gmail.com",
        addressLine: "V Olšinách 795/13, Praha 10 – Vršovice",
        addressShort: "V Olšinách",
        lat: 50.0675,
        lon: 14.4845,
        openingHoursProfile: "pragueBranch",
    },
]

const ALL_BRANCHES: ShopBranch[] = [...CZ_SHOP_BRANCHES, ...UA_SHOP_BRANCHES]

export const SHOP_BRANCHES: Record<ShopBranchId, ShopBranch> = Object.fromEntries(
    ALL_BRANCHES.map(b => [b.id, b])
)

export const BRANCH_IDS_BY_CITY: Partial<Record<ShopCityId, ShopBranchId[]>> = {}
for (const branch of ALL_BRANCHES) {
    const list = BRANCH_IDS_BY_CITY[branch.cityId] ?? []
    list.push(branch.id)
    BRANCH_IDS_BY_CITY[branch.cityId] = list
}

export const CZECH_SHOP_CITY_IDS = ["cz_praha"] as const satisfies readonly ShopCityId[]

const CZECH_CITY_IDS = new Set<ShopCityId>(CZECH_SHOP_CITY_IDS)

export function isCzechShopCityId(cityId: ShopCityId): boolean {
    return CZECH_CITY_IDS.has(cityId)
}

export function isShopBranchId(v: string | null | undefined): v is ShopBranchId {
    return v != null && v in SHOP_BRANCHES
}

export function getShopBranch(branchId: ShopBranchId): ShopBranch {
    return SHOP_BRANCHES[branchId] ?? SHOP_BRANCHES.cz_praha_holesovice
}

/** Short label for the selected storefront (branch name, else address). */
export function shopBranchDisplayLabel(branch: ShopBranch): string {
    const name = branch.name?.trim()
    if (name) return name
    return branch.addressShort?.trim() || branch.addressLine
}

export function getDefaultBranchIdForCity(cityId: ShopCityId): ShopBranchId {
    const ids = BRANCH_IDS_BY_CITY[cityId]
    if (ids?.[0]) return ids[0]
    if (isShopBranchId(cityId)) return cityId
    return "cz_praha_holesovice"
}

export function getBranchesForCity(cityId: ShopCityId): ShopBranch[] {
    const ids = BRANCH_IDS_BY_CITY[cityId] ?? []
    return ids.map(id => SHOP_BRANCHES[id])
}

/** @deprecated Use {@link getShopBranch} — kept for catalog/API city grouping. */
export function getShopLocation(cityId: ShopCityId): ShopBranch {
    return getShopBranch(getDefaultBranchIdForCity(cityId))
}

export function getShopLocationOpeningHours(
    branch: ShopBranch,
    shop: ShopTranslations
): LocationHoursProfile | null {
    if (branch.openingHoursProfile === "pragueBranch") {
        return shop.locationHours.pragueBranch
    }
    if (branch.openingHoursProfile === "ukraineBranch") {
        return shop.locationHours.ukraineBranch
    }
    return null
}

export function listUkraineCityIds(): ShopCityId[] {
    return [...UKRAINE_SHOP_CITY_IDS]
}
