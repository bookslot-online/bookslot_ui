"use client"

import { useCallback, useEffect, useState } from "react"
import clsx from "clsx"
import { getLocale } from "@/lib/i18n"
import { useTranslation } from "@/lib/i18n/useTranslation"
import {
    emptyDeliveryAddress,
    fetchDeliveryAddressBook,
    getPrimaryAddressFromBook,
    normalizeDeliveryPayload,
    savePrimaryDeliveryAddress,
    type DeliveryAddressPayload,
} from "@/lib/sushiboss/deliveryAddressApi"
import { DeliveryAddressFormFields } from "@/components/sushiboss/DeliveryAddressFormFields"
import { countryBiasForCity, mapsLanguageForLocale } from "@/lib/sushiboss/deliveryAddressLocale"
import { DEFAULT_SHOP_CITY_ID, normalizeStoredShopCityId } from "@/lib/i18n/types"

function readAuthChangeReason(event: Event): string | undefined {
    return (event as CustomEvent<{ reason?: string }>).detail?.reason
}

/** Delivery address is unrelated to email/phone/profile saves — skip reload to avoid mobile scroll jumps. */
function shouldReloadDeliveryOnAuthChange(reason: string | undefined): boolean {
    if (!reason) return true
    return (
        reason !== "phone-updated" &&
        reason !== "email-updated" &&
        reason !== "profile-updated" &&
        reason !== "delivery-updated"
    )
}

export function AccountDeliveryForm({ className }: { className?: string }) {
    const t = useTranslation()
    const [draft, setDraft] = useState<DeliveryAddressPayload>(emptyDeliveryAddress())
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [ok, setOk] = useState<string | null>(null)

    const [shopCityId, setShopCityId] = useState(DEFAULT_SHOP_CITY_ID)
    useEffect(() => {
        try {
            setShopCityId(normalizeStoredShopCityId(localStorage.getItem("sushiboss_city")))
        } catch {
            /* ignore */
        }
    }, [])

    const labels = {
        search: t.profile.deliverySearchAddress,
        searchPlaceholder: t.profile.deliverySearchPlaceholder,
        searchHint: t.profile.deliverySearchHint,
        mapsError: t.profile.deliveryMapsError,
        line1: t.profile.deliveryLine1,
        line2: t.profile.deliveryLine2,
        city: t.profile.deliveryCity,
        postalCode: t.profile.deliveryPostalCode,
        country: t.profile.deliveryCountry,
        note: t.profile.deliveryNote,
        structuredPending: t.profile.deliveryAddressStructuredPending,
    }

    const load = useCallback(async (options?: { silent?: boolean }) => {
        if (!options?.silent) {
            setLoading(true)
        }
        setError(null)
        try {
            const book = await fetchDeliveryAddressBook()
            const primary = getPrimaryAddressFromBook(book)
            setDraft(primary ?? emptyDeliveryAddress())
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : t.profile.deliveryLoadFailed)
        } finally {
            if (!options?.silent) {
                setLoading(false)
            }
        }
    }, [t.profile.deliveryLoadFailed])

    useEffect(() => {
        void load()
    }, [load])

    useEffect(() => {
        const onAuth = (event: Event) => {
            const reason = readAuthChangeReason(event)
            if (!shouldReloadDeliveryOnAuthChange(reason)) return
            void load({ silent: true })
        }
        window.addEventListener("auth:changed", onAuth)
        return () => window.removeEventListener("auth:changed", onAuth)
    }, [load])

    const save = async () => {
        setSaving(true)
        setError(null)
        setOk(null)
        try {
            await savePrimaryDeliveryAddress(normalizeDeliveryPayload(draft))
            setOk(t.profile.deliverySaved)
            setTimeout(() => setOk(null), 1200)
            window.dispatchEvent(new CustomEvent("auth:changed", { detail: { reason: "delivery-updated" } }))
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : t.profile.deliverySaveFailed)
        } finally {
            setSaving(false)
        }
    }

    return (
        <div
            className={clsx("relative glass no-glass-hover p-4 sm:p-6 shadow-none", className)}
            suppressHydrationWarning
        >
            <div className="glass rounded-2xl p-6" suppressHydrationWarning>
                <h2 className="mb-1 text-2xl font-bold text-zinc-900 dark:text-zinc-100 sm:text-3xl">
                    {t.profile.deliveryInformation}
                </h2>
                <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-300">{t.profile.deliveryPrimaryDescription}</p>
                {loading ? (
                    <p className="text-sm text-zinc-600 dark:text-zinc-300">{t.profile.loading}</p>
                ) : (
                    <div className="max-w-xl space-y-4">
                        <DeliveryAddressFormFields
                            value={draft}
                            onChange={setDraft}
                            labels={labels}
                            countryBias={countryBiasForCity(shopCityId)}
                            mapsLanguage={mapsLanguageForLocale(
                                typeof window !== "undefined" ? getLocale() : "en"
                            )}
                        />
                        <div className="flex flex-col items-start gap-3 pt-2">
                            <button
                                className="btn-primary min-w-[120px] px-4 disabled:opacity-60 sm:min-w-[120px] sm:px-6"
                                onClick={() => void save()}
                                disabled={saving}
                            >
                                {saving ? t.profile.saving : t.common.save}
                            </button>
                            {ok && <span className="text-sm text-emerald-600">{ok}</span>}
                            {error && <span className="text-sm text-rose-600">{error}</span>}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
