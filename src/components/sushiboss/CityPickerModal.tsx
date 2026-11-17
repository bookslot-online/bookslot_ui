"use client"

import { useCallback, useEffect, useState } from "react"
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from "@headlessui/react"
import clsx from "clsx"
import { ChevronLeft, MapPin, Navigation, X } from "lucide-react"
import type { ShopTranslations } from "@/lib/i18n/types"
import type { ShopCityId } from "@/lib/i18n/types"
import { UKRAINE_SHOP_CITY_IDS } from "@/lib/i18n/types"
import { useTranslation } from "@/lib/i18n/useTranslation"
import type { ShopBranchId } from "@/lib/sushiboss/shopBranchTypes"
import { requestNearestShopBranchId } from "@/lib/sushiboss/findNearestShopCity"
import {
    CZECH_SHOP_CITY_IDS,
    getBranchesForCity,
    getShopBranch,
    isCzechShopCityId,
    shopBranchDisplayLabel,
} from "@/lib/sushiboss/shopBranches"

export type { ShopCityId }

type PickerLevel = "regions" | "ukraine" | "prague" | "branches"

interface CityPickerModalProps {
    open: boolean
    onClose: () => void
    shop: ShopTranslations
    selectedBranchId: ShopBranchId
    onSelectBranch: (id: ShopBranchId) => void
}

function pickerBtnClass(active: boolean, nested = false) {
    return clsx(
        "rounded-xl border text-left text-sm transition",
        nested ? "w-full px-3 py-2.5" : "w-full px-4 py-3.5",
        active
            ? "border-sushiboss-brown/60 bg-sushiboss-brown/15 text-zinc-900 dark:text-sushiboss-dust"
            : "border-black/10 bg-black/[0.03] text-zinc-800 hover:border-black/20 dark:border-sushiboss-ash/15 dark:bg-white/[0.03] dark:text-sushiboss-dust/90 dark:hover:border-sushiboss-ash/30"
    )
}

export function CityPickerModal({
    open,
    onClose,
    shop,
    selectedBranchId,
    onSelectBranch,
}: CityPickerModalProps) {
    const t = useTranslation()
    const selectedBranch = getShopBranch(selectedBranchId)
    const [level, setLevel] = useState<PickerLevel>("regions")
    const [branchCityId, setBranchCityId] = useState<ShopCityId | null>(null)
    const [geoLoading, setGeoLoading] = useState(false)
    const [geoError, setGeoError] = useState<string | null>(null)

    const resetNav = useCallback(() => {
        setLevel("regions")
        setBranchCityId(null)
        setGeoError(null)
    }, [])

    useEffect(() => {
        if (open) resetNav()
    }, [open, resetNav])

    const selectAndClose = (id: ShopBranchId) => {
        onSelectBranch(id)
        onClose()
    }

    const openCity = (id: ShopCityId) => {
        const branches = getBranchesForCity(id)
        if (branches.length > 1) {
            setBranchCityId(id)
            setLevel("branches")
            return
        }
        if (branches[0]) selectAndClose(branches[0].id)
    }

    const handleFindNearby = async () => {
        setGeoLoading(true)
        setGeoError(null)
        try {
            const id = await requestNearestShopBranchId()
            selectAndClose(id)
        } catch (e) {
            const msg = e instanceof Error ? e.message : ""
            setGeoError(
                msg === "geolocation_denied" ? shop.findNearbyDenied : shop.findNearbyError
            )
        } finally {
            setGeoLoading(false)
        }
    }

    const goBack = () => {
        if (level === "branches") {
            setLevel(branchCityId != null && isCzechShopCityId(branchCityId) ? "prague" : "ukraine")
            setBranchCityId(null)
            return
        }
        if (level === "ukraine" || level === "prague") {
            resetNav()
        }
    }

    const headerTitle =
        level === "regions"
            ? shop.selectCity
            : level === "ukraine"
              ? shop.sectionUkraine
              : level === "prague"
                ? shop.regionPrague
                : branchCityId
                  ? shop.cities[branchCityId]
                  : shop.selectCity

    const cityBranches = branchCityId ? getBranchesForCity(branchCityId) : []

    return (
        <Dialog open={open} onClose={onClose} className="relative z-[150]">
            <DialogBackdrop className="fixed inset-0 bg-black/70 backdrop-blur-sm dark:bg-black/70" />
            <div className="fixed inset-0 flex items-center justify-center p-4">
                <DialogPanel className="flex max-h-[min(90dvh,640px)] w-full max-w-lg flex-col rounded-2xl border border-black/10 bg-white/95 text-zinc-900 shadow-2xl shadow-black/15 backdrop-blur-xl dark:border-sushiboss-ash/20 dark:bg-sushiboss-onyx/95 dark:text-sushiboss-dust dark:shadow-black/50">
                    <div className="flex shrink-0 items-center gap-2 border-b border-black/10 p-4 pb-3 dark:border-sushiboss-ash/10 sm:px-6 sm:pt-6">
                        {level !== "regions" ? (
                            <button
                                type="button"
                                onClick={goBack}
                                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-zinc-500 transition hover:bg-black/5 hover:text-zinc-900 dark:text-sushiboss-ash dark:hover:bg-white/5 dark:hover:text-sushiboss-dust"
                                aria-label={t.common.back}
                            >
                                <ChevronLeft size={20} aria-hidden />
                            </button>
                        ) : null}
                        <DialogTitle className="min-w-0 flex-1 text-lg font-semibold tracking-tight text-zinc-900 dark:text-sushiboss-dust">
                            {level === "regions" ? (
                                <>
                                    {shop.yourCity}:{" "}
                                    <span className="text-zinc-500 dark:text-sushiboss-ash">
                                        {shopBranchDisplayLabel(selectedBranch)}
                                    </span>
                                </>
                            ) : (
                                headerTitle
                            )}
                        </DialogTitle>
                        <button
                            type="button"
                            onClick={onClose}
                            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-zinc-500 transition hover:bg-black/5 hover:text-zinc-900 dark:text-sushiboss-ash dark:hover:bg-white/5 dark:hover:text-sushiboss-dust"
                            aria-label={shop.selectCity}
                        >
                            <X size={20} aria-hidden />
                        </button>
                    </div>

                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
                        {level === "regions" ? (
                            <div className="grid gap-2">
                                <button
                                    type="button"
                                    onClick={() => setLevel("ukraine")}
                                    className={pickerBtnClass(false)}
                                >
                                    <span className="block font-medium">{shop.sectionUkraine}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setLevel("prague")}
                                    className={pickerBtnClass(false)}
                                >
                                    <span className="block font-medium">{shop.regionPrague}</span>
                                </button>
                            </div>
                        ) : null}

                        {level === "ukraine" ? (
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                {UKRAINE_SHOP_CITY_IDS.map(id => (
                                    <button
                                        key={id}
                                        type="button"
                                        onClick={() => openCity(id)}
                                        className={pickerBtnClass(selectedBranch.cityId === id, true)}
                                    >
                                        {shop.cities[id]}
                                    </button>
                                ))}
                            </div>
                        ) : null}

                        {level === "prague" ? (
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                {CZECH_SHOP_CITY_IDS.map(id => (
                                    <button
                                        key={id}
                                        type="button"
                                        onClick={() => openCity(id)}
                                        className={pickerBtnClass(selectedBranch.cityId === id, true)}
                                    >
                                        {shop.cities[id]}
                                    </button>
                                ))}
                            </div>
                        ) : null}

                        {level === "branches" ? (
                            <div className="grid gap-2">
                                {cityBranches.map(branch => (
                                    <button
                                        key={branch.id}
                                        type="button"
                                        onClick={() => selectAndClose(branch.id)}
                                        className={pickerBtnClass(selectedBranchId === branch.id)}
                                    >
                                        <span className="block font-medium">{shopBranchDisplayLabel(branch)}</span>
                                        <span className="mt-0.5 block text-xs text-zinc-500 dark:text-sushiboss-ash/85">
                                            {shopBranchDisplayLabel(branch) === branch.addressLine
                                                ? branch.phoneDisplay
                                                : branch.addressLine}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        ) : null}
                    </div>

                    <div className="shrink-0 border-t border-black/10 px-4 py-4 dark:border-sushiboss-ash/10 sm:px-6">
                        {geoError ? (
                            <p className="mb-3 text-center text-xs text-rose-500 dark:text-rose-300/90">{geoError}</p>
                        ) : null}
                        <button
                            type="button"
                            disabled={geoLoading}
                            onClick={() => void handleFindNearby()}
                            className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-60"
                        >
                            {geoLoading ? (
                                <Navigation className="h-4 w-4 animate-pulse" aria-hidden />
                            ) : (
                                <MapPin className="h-4 w-4" aria-hidden />
                            )}
                            {geoLoading ? shop.findNearbyLoading : shop.findNearbyLabel}
                        </button>
                    </div>
                </DialogPanel>
            </div>
        </Dialog>
    )
}
