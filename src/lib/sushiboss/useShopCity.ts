"use client"

import { useEffect, useState } from "react"
import {
    DEFAULT_SHOP_CITY_ID,
    isShopCityId,
    normalizeStoredShopCityId,
    type ShopCityId,
} from "@/lib/i18n/types"
import {
    getDefaultBranchIdForCity,
    getShopBranch,
    isShopBranchId,
    type ShopBranch,
    type ShopBranchId,
} from "@/lib/sushiboss/shopBranches"

export const SHOP_CITY_STORAGE_KEY = "sushiboss_city"
export const SHOP_BRANCH_STORAGE_KEY = "sushiboss_branch"

export function readStoredShopBranchId(): ShopBranchId {
    try {
        const rawBranch = localStorage.getItem(SHOP_BRANCH_STORAGE_KEY)
        if (isShopBranchId(rawBranch)) return rawBranch

        const cityId = normalizeStoredShopCityId(localStorage.getItem(SHOP_CITY_STORAGE_KEY))
        return getDefaultBranchIdForCity(cityId)
    } catch {
        return getDefaultBranchIdForCity(DEFAULT_SHOP_CITY_ID)
    }
}

export function readStoredShopCityId(): ShopCityId {
    return getShopBranch(readStoredShopBranchId()).cityId
}

export function persistShopBranchId(branchId: ShopBranchId): void {
    try {
        const branch = getShopBranch(branchId)
        localStorage.setItem(SHOP_BRANCH_STORAGE_KEY, branchId)
        localStorage.setItem(SHOP_CITY_STORAGE_KEY, branch.cityId)
        window.dispatchEvent(new Event("sushiboss:city-changed"))
    } catch {
        /* ignore */
    }
}

export function persistShopCityId(cityId: ShopCityId): void {
    persistShopBranchId(getDefaultBranchIdForCity(cityId))
}

export type UseShopCityResult = {
    cityId: ShopCityId
    branchId: ShopBranchId
    branch: ShopBranch
    /** @deprecated Alias for branch — contact UI should use `branch`. */
    location: ShopBranch
    setBranchId: (id: ShopBranchId) => void
    setCityId: (id: ShopCityId) => void
}

export function useShopCity(): UseShopCityResult {
    const [branchId, setBranchIdState] = useState<ShopBranchId>(() => {
        if (typeof window !== "undefined") {
            return readStoredShopBranchId()
        }
        return getDefaultBranchIdForCity(DEFAULT_SHOP_CITY_ID)
    })

    useEffect(() => {
        const sync = () => {
            const nextBranchId = readStoredShopBranchId()
            setBranchIdState(nextBranchId)
            try {
                const branch = getShopBranch(nextBranchId)
                const rawCity = localStorage.getItem(SHOP_CITY_STORAGE_KEY)
                if (!rawCity || rawCity !== branch.cityId) {
                    localStorage.setItem(SHOP_CITY_STORAGE_KEY, branch.cityId)
                }
                const rawBranch = localStorage.getItem(SHOP_BRANCH_STORAGE_KEY)
                if (!rawBranch || rawBranch !== nextBranchId) {
                    localStorage.setItem(SHOP_BRANCH_STORAGE_KEY, nextBranchId)
                }
                if (rawCity && !isShopBranchId(rawBranch) && isShopCityId(rawCity)) {
                    const migrated = getDefaultBranchIdForCity(rawCity)
                    localStorage.setItem(SHOP_BRANCH_STORAGE_KEY, migrated)
                }
            } catch {
                /* ignore */
            }
        }
        sync()
        window.addEventListener("sushiboss:city-changed", sync)
        return () => window.removeEventListener("sushiboss:city-changed", sync)
    }, [])

    const setBranchId = (id: ShopBranchId) => {
        setBranchIdState(id)
        persistShopBranchId(id)
    }

    const branch = getShopBranch(branchId)

    return {
        cityId: branch.cityId,
        branchId,
        branch,
        location: branch,
        setBranchId,
        setCityId: (cityId: ShopCityId) => setBranchId(getDefaultBranchIdForCity(cityId)),
    }
}
