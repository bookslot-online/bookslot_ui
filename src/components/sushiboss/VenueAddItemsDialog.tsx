"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"
import { getLocale } from "@/lib/i18n"
import { useTranslation } from "@/lib/i18n/useTranslation"
import type { Locale } from "@/lib/i18n/types"
import { fetchShopCatalog, formatCzkFromCents, productDisplayName, type ShopProductApi } from "@/lib/sushiboss/shopApi"
import { staffSearchProducts, staffDisplayLocaleForQuery } from "@/lib/sushiboss/shopCatalogView"
import { addVenueOrderLines } from "@/lib/sushiboss/shopVenueOrderActions"
import {
    addOrMergeVenueDraftLine,
    changeVenueDraftQty,
    setVenueDraftOptionQuantity,
    toVenueOrderLineInput,
    venueDraftLinesSubtotalCents,
    venueDraftOptionsSignature,
    type VenueDraftOrderLine,
} from "@/lib/sushiboss/venueDraftOrderLines"
import { resolveStaffAllowedOptionIds } from "@/lib/sushiboss/shopProductOptions"
import { useVenueProductOptions } from "@/lib/sushiboss/useVenueProductOptions"
import { VenueDraftLineCard } from "@/components/sushiboss/VenueDraftLineCard"
import type { CategoryId } from "@/components/sushiboss/CategoryRail"
import { useModalScrollLock } from "@/lib/ui/useModalScrollLock"

const CATALOG_CATEGORIES: CategoryId[] = ["sets", "fishDogs", "rolls", "sushi", "burgers", "drinks", "extras"]

const FIELD_CLS =
    "h-10 w-full rounded-xl border border-black/10 bg-white/90 px-3 text-sm text-zinc-900 outline-none transition focus:border-rose-500/50 dark:border-white/10 dark:bg-white/5 dark:text-zinc-100"

type VenueAddItemsDialogProps = {
    open: boolean
    onClose: () => void
    orderId: string
    cityId: string
    onAdded: () => void
}

export function VenueAddItemsDialog({ open, onClose, orderId, cityId, onAdded }: VenueAddItemsDialogProps) {
    const t = useTranslation()
    const [mounted, setMounted] = useState(false)
    const [locale, setLocale] = useState<Locale>("uk")
    const [catalog, setCatalog] = useState<ShopProductApi[]>([])
    const [catalogLoading, setCatalogLoading] = useState(false)
    const [productQuery, setProductQuery] = useState("")
    const [drafts, setDrafts] = useState<VenueDraftOrderLine[]>([])
    const [expandedDraftId, setExpandedDraftId] = useState<string | null>(null)
    const [autoExpandDraftId, setAutoExpandDraftId] = useState<string | null>(null)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useModalScrollLock(open)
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
        setCatalogLoading(true)
        ;(async () => {
            try {
                const buckets = await Promise.all(
                    CATALOG_CATEGORIES.map(category => fetchShopCatalog(cityId, category))
                )
                if (cancelled) return
                const merged: ShopProductApi[] = []
                const seen = new Set<string>()
                for (const bucket of buckets) {
                    for (const product of bucket) {
                        if (!product.active || seen.has(product.id)) continue
                        seen.add(product.id)
                        merged.push(product)
                    }
                }
                merged.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
                setCatalog(merged)
            } catch {
                if (!cancelled) setCatalog([])
            } finally {
                if (!cancelled) setCatalogLoading(false)
            }
        })()
        return () => {
            cancelled = true
        }
    }, [cityId, open])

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

    const filteredProducts = useMemo(() => {
        if (!productQuery.trim()) return catalog.slice(0, 40)
        return staffSearchProducts(catalog, productQuery, "featured").slice(0, 40)
    }, [catalog, productQuery])

    const displayLocaleByProductId = useMemo(() => {
        const map: Record<string, Locale> = {}
        for (const product of filteredProducts) {
            map[product.id] = staffDisplayLocaleForQuery(product, productQuery, locale)
        }
        return map
    }, [filteredProducts, productQuery, locale])

    const lineOptionProductIds = useMemo(
        () => drafts.filter(line => line.allowedOptionIds.length > 0).map(line => line.productId),
        [drafts]
    )
    const { optionsByProductId, loadOptions, isLoading: isLineOptionsLoading } = useVenueProductOptions(
        cityId,
        lineOptionProductIds
    )

    useEffect(() => {
        if (!autoExpandDraftId) return
        setExpandedDraftId(autoExpandDraftId)
        setAutoExpandDraftId(null)
    }, [autoExpandDraftId, drafts])

    const optionProductsById = useMemo(() => {
        const map = new Map<string, ShopProductApi>()
        for (const product of catalog) map.set(product.id, product)
        for (const options of Object.values(optionsByProductId)) {
            for (const option of options) map.set(option.id, option)
        }
        return map
    }, [catalog, optionsByProductId])

    const addDraft = useCallback(
        (product: ShopProductApi) => {
            const displayLocale = displayLocaleByProductId[product.id] ?? locale
            const allowedOptionIds = resolveStaffAllowedOptionIds(product)
            void loadOptions(product.id)
            setDrafts(prev => {
                const next = addOrMergeVenueDraftLine(prev, {
                    productId: product.id,
                    name: productDisplayName(product, displayLocale),
                    unitPriceCents: product.priceCents,
                    allowedOptionIds,
                    selectedOptions: [],
                })
                if (allowedOptionIds.length > 0) {
                    const added = next.find(
                        line =>
                            line.productId === product.id &&
                            venueDraftOptionsSignature(line.selectedOptions) ===
                                venueDraftOptionsSignature([])
                    )
                    if (added) setAutoExpandDraftId(added.draftId)
                }
                return next
            })
        },
        [displayLocaleByProductId, loadOptions, locale]
    )

    const changeDraftQty = useCallback((draftId: string, delta: number) => {
        setDrafts(prev => {
            const next = changeVenueDraftQty(prev, draftId, delta)
            if (!next.some(line => line.draftId === draftId)) {
                setExpandedDraftId(expanded => (expanded === draftId ? null : expanded))
            }
            return next
        })
    }, [])

    const setOptionQuantity = useCallback(
        (draftId: string, optionProductId: string, groupId: string, quantity: number) => {
            setDrafts(prev => setVenueDraftOptionQuantity(prev, draftId, optionProductId, groupId, quantity))
        },
        []
    )

    const draftTotalCents = useMemo(
        () => venueDraftLinesSubtotalCents(drafts, optionProductsById),
        [drafts, optionProductsById]
    )

    const submit = useCallback(async () => {
        if (drafts.length === 0) return
        setSubmitting(true)
        setError(null)
        try {
            await addVenueOrderLines(orderId, drafts.map(toVenueOrderLineInput))
            setDrafts([])
            setExpandedDraftId(null)
            onAdded()
            onClose()
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : t.venue.updateFailed)
        } finally {
            setSubmitting(false)
        }
    }, [drafts, orderId, onAdded, onClose, t.venue])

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
                            {t.venue.addItemsTitle}
                        </h2>
                        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                            {t.venue.addItemsDescription}
                        </p>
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

                    <div>
                        <input
                            type="text"
                            value={productQuery}
                            onChange={e => setProductQuery(e.target.value)}
                            placeholder={t.venue.addItemsSearchPlaceholder}
                            className={FIELD_CLS}
                        />
                        <div className="mt-2 max-h-56 space-y-1 overflow-auto rounded-xl border border-black/10 dark:border-white/10">
                            {catalogLoading ? (
                                <p className="px-3 py-2 text-sm text-zinc-500">{t.venue.addItemsLoading}</p>
                            ) : filteredProducts.length === 0 ? (
                                <p className="px-3 py-2 text-sm text-zinc-500">{t.venue.createOrderNoProducts}</p>
                            ) : (
                                filteredProducts.map(product => (
                                    <button
                                        type="button"
                                        key={product.id}
                                        onClick={() => addDraft(product)}
                                        className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-rose-500/10 dark:hover:bg-white/5"
                                    >
                                        <span className="min-w-0 text-zinc-800 dark:text-zinc-200">
                                            {productDisplayName(product, displayLocaleByProductId[product.id] ?? locale)}
                                        </span>
                                        <span className="shrink-0 text-xs text-zinc-500">
                                            {formatCzkFromCents(product.priceCents)}
                                        </span>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>

                    {drafts.length > 0 ? (
                        <div className="space-y-2">
                            {drafts.map(d => (
                                <VenueDraftLineCard
                                    key={d.draftId}
                                    line={d}
                                    catalog={catalog}
                                    optionProducts={optionsByProductId[d.productId] ?? []}
                                    optionsLoading={isLineOptionsLoading(d.productId)}
                                    supportsAddons={d.allowedOptionIds.length > 0}
                                    locale={locale}
                                    expanded={expandedDraftId === d.draftId}
                                    onToggleExpanded={() =>
                                        setExpandedDraftId(prev => (prev === d.draftId ? null : d.draftId))
                                    }
                                    onChangeQty={delta => changeDraftQty(d.draftId, delta)}
                                    onSetOptionQuantity={(optionProductId, groupId, quantity) =>
                                        setOptionQuantity(d.draftId, optionProductId, groupId, quantity)
                                    }
                                    priceHint="perUnit"
                                />
                            ))}
                            <p className="text-right text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                {t.shop.cartTotal}: {formatCzkFromCents(draftTotalCents)}
                            </p>
                        </div>
                    ) : null}
                </div>

                <div className="border-t border-black/10 px-5 py-4 dark:border-white/10">
                    <button
                        type="button"
                        onClick={() => void submit()}
                        disabled={submitting || drafts.length === 0}
                        className="btn-primary w-full"
                    >
                        {submitting ? t.shop.cartPlacingOrder : t.venue.addItemsAddToOrder}
                    </button>
                </div>
            </div>
        </div>
        </>,
        document.body
    )
}
