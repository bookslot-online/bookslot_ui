"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"
import clsx from "clsx"
import { getLocale } from "@/lib/i18n"
import { useTranslation } from "@/lib/i18n/useTranslation"
import type { Locale } from "@/lib/i18n/types"
import {
    fetchProductOptions,
    productDisplayName,
    type ShopProductApi,
} from "@/lib/sushiboss/shopApi"
import {
    buildShopExtraOptionGroups,
    maxOptionQuantityForGroup,
    optionGroupLabel,
    sortStaffExtraOptionGroups,
} from "@/lib/sushiboss/shopProductOptions"
import {
    addVenueOrderLineOption,
    removeVenueOrderLineOption,
} from "@/lib/sushiboss/shopVenueOrderActions"
import { VenueAddonChip } from "@/components/sushiboss/VenueAddonChip"
import { useModalScrollLock } from "@/lib/ui/useModalScrollLock"

type LineAddonSelection = {
    optionId: string
    quantity: number
}

type VenueLineAddonsDialogProps = {
    open: boolean
    onClose: () => void
    orderId: string
    productId: string
    productName: string
    cityId: string
    initialSelectedOptions: LineAddonSelection[]
    onAdded: () => void
}

function aggregateSelectedOptions(options: LineAddonSelection[]): Record<string, number> {
    const map: Record<string, number> = {}
    for (const option of options) {
        if (!option.optionId) continue
        map[option.optionId] = (map[option.optionId] ?? 0) + (option.quantity > 0 ? option.quantity : 1)
    }
    return map
}

function addonDraftsEqual(a: Record<string, number>, b: Record<string, number>): boolean {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)])
    for (const key of keys) {
        if ((a[key] ?? 0) !== (b[key] ?? 0)) return false
    }
    return true
}

export function VenueLineAddonsDialog({
    open,
    onClose,
    orderId,
    productId,
    productName,
    cityId,
    initialSelectedOptions,
    onAdded,
}: VenueLineAddonsDialogProps) {
    const t = useTranslation()
    const [mounted, setMounted] = useState(false)
    const [locale, setLocale] = useState<Locale>("uk")
    const [options, setOptions] = useState<ShopProductApi[]>([])
    const [loading, setLoading] = useState(false)
    const [baseline, setBaseline] = useState<Record<string, number>>({})
    const [draft, setDraft] = useState<Record<string, number>>({})
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)
    /** Prevents draft reset when the parent re-renders (venue page ticks every second). */
    const draftInitSessionRef = useRef<string | null>(null)

    useModalScrollLock(open)

    const initialSelectedKey = useMemo(
        () => JSON.stringify(initialSelectedOptions),
        [initialSelectedOptions]
    )

    useEffect(() => setMounted(true), [])

    useEffect(() => {
        const sync = () => setLocale(getLocale())
        sync()
        window.addEventListener("locale:changed", sync)
        return () => window.removeEventListener("locale:changed", sync)
    }, [])

    useEffect(() => {
        if (!open) return
        let cancelled = false
        setLoading(true)
        setError(null)
        ;(async () => {
            try {
                const resolved = await fetchProductOptions(productId, cityId)
                if (cancelled) return
                setOptions(resolved)
            } catch {
                if (!cancelled) setOptions([])
            } finally {
                if (!cancelled) setLoading(false)
            }
        })()
        return () => {
            cancelled = true
        }
    }, [cityId, open, productId])

    useEffect(() => {
        if (!open) {
            draftInitSessionRef.current = null
            return
        }
        const sessionKey = `${orderId}|${productId}|${initialSelectedKey}`
        if (draftInitSessionRef.current === sessionKey) return
        draftInitSessionRef.current = sessionKey

        const initial = aggregateSelectedOptions(initialSelectedOptions)
        setBaseline(initial)
        setDraft({ ...initial })
        setError(null)
    }, [open, orderId, productId, initialSelectedKey, initialSelectedOptions])

    useEffect(() => {
        if (!open) return
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !submitting) {
                e.preventDefault()
                onClose()
            }
        }
        document.addEventListener("keydown", onKey)
        return () => document.removeEventListener("keydown", onKey)
    }, [onClose, open, submitting])

    const groups = useMemo(
        () => sortStaffExtraOptionGroups(buildShopExtraOptionGroups(options)),
        [options]
    )

    const isDirty = useMemo(() => !addonDraftsEqual(baseline, draft), [baseline, draft])

    const setDraftQuantity = useCallback((optionProductId: string, quantity: number) => {
        setDraft(prev => {
            const next = { ...prev }
            if (quantity <= 0) {
                delete next[optionProductId]
            } else {
                next[optionProductId] = quantity
            }
            return next
        })
    }, [])

    const submit = useCallback(async () => {
        if (!isDirty) {
            onClose()
            return
        }
        setSubmitting(true)
        setError(null)
        try {
            const optionIds = new Set([...Object.keys(baseline), ...Object.keys(draft)])
            for (const optionProductId of optionIds) {
                const before = baseline[optionProductId] ?? 0
                const after = draft[optionProductId] ?? 0
                if (before === after) continue
                if (before > 0) {
                    await removeVenueOrderLineOption(orderId, productId, optionProductId)
                }
                if (after > 0) {
                    await addVenueOrderLineOption(orderId, productId, optionProductId, after)
                }
            }
            onAdded()
            onClose()
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : t.venue.updateFailed)
        } finally {
            setSubmitting(false)
        }
    }, [baseline, draft, isDirty, onAdded, onClose, orderId, productId, t.venue.updateFailed])

    if (!open || !mounted) return null

    return createPortal(
        <>
            <div
                className="fixed inset-0 z-[150] bg-black/50 backdrop-blur-sm"
                onClick={() => {
                    if (!submitting) onClose()
                }}
                aria-hidden
            />
            <div className="fixed inset-0 z-[150] flex items-end justify-center p-0 sm:items-center sm:p-4">
                <div
                    role="dialog"
                    aria-modal="true"
                    className="flex max-h-[min(92dvh,calc(100dvh-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px)))] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-black/10 bg-zinc-100 pb-[env(safe-area-inset-bottom,0px)] shadow-2xl dark:border-sushiboss-ash/20 dark:bg-[#0f1612] sm:rounded-2xl sm:pb-0"
                >
                <div className="flex items-start justify-between gap-3 border-b border-black/10 px-5 py-4 dark:border-white/10">
                    <div>
                        <h2 className="text-lg font-semibold text-zinc-900 dark:text-sushiboss-dust">
                            {t.venue.lineAddonsTitle}
                        </h2>
                        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{productName}</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        className="rounded-lg p-2 text-zinc-500 transition hover:bg-black/5 hover:text-zinc-800 disabled:opacity-50 dark:hover:bg-white/10 dark:hover:text-zinc-200"
                        aria-label={t.common.close}
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
                    {error ? <p className="text-sm text-rose-600">{error}</p> : null}

                    {loading ? (
                        <p className="text-sm text-zinc-500">{t.venue.addItemsLoading}</p>
                    ) : groups.length === 0 ? (
                        <p className="text-sm text-zinc-500">{t.venue.lineAddonsNone}</p>
                    ) : (
                        groups.map(group => {
                            const groupMax = maxOptionQuantityForGroup(group.id)
                            const isRollGroup = group.id === "roll_addons"
                            return (
                                <div key={group.id}>
                                    <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
                                        {optionGroupLabel(group.id, t.shop.optionGroups)}
                                    </p>
                                    <div
                                        className={clsx(
                                            isRollGroup
                                                ? "grid grid-cols-2 gap-1.5 sm:grid-cols-3"
                                                : "flex flex-wrap gap-1.5"
                                        )}
                                    >
                                        {group.items.map(opt => {
                                            const qty = draft[opt.id] ?? 0
                                            const atMax = qty >= groupMax
                                            const label = productDisplayName(opt, locale)
                                            return (
                                                <VenueAddonChip
                                                    key={opt.id}
                                                    label={label}
                                                    priceCents={opt.priceCents}
                                                    quantity={qty}
                                                    atMax={atMax}
                                                    addLabel={t.shop.addExtraShort}
                                                    disabled={submitting}
                                                    onAdd={() => setDraftQuantity(opt.id, 1)}
                                                    onDecrement={() => setDraftQuantity(opt.id, qty - 1)}
                                                    onIncrement={() => setDraftQuantity(opt.id, qty + 1)}
                                                />
                                            )
                                        })}
                                    </div>
                                </div>
                            )
                        })
                    )}
                </div>

                <div className="border-t border-black/10 px-5 py-4 dark:border-white/10">
                    <button
                        type="button"
                        onClick={() => void submit()}
                        disabled={submitting || !isDirty}
                        className="btn-primary w-full"
                    >
                        {submitting ? t.shop.cartPlacingOrder : t.common.save}
                    </button>
                </div>
            </div>
        </div>
        </>,
        document.body
    )
}
