"use client"

import { ChevronDown, Minus, Plus } from "lucide-react"
import clsx from "clsx"
import { useTranslation } from "@/lib/i18n/useTranslation"
import type { Locale } from "@/lib/i18n/types"
import { formatCzkFromCents, productDisplayName, type ShopProductApi } from "@/lib/sushiboss/shopApi"
import {
    buildShopExtraOptionGroups,
    maxOptionQuantityForGroup,
    optionGroupLabel,
    sortStaffExtraOptionGroups,
} from "@/lib/sushiboss/shopProductOptions"
import { VenueAddonChip } from "@/components/sushiboss/VenueAddonChip"
import {
    venueDraftLineTotalCents,
    type VenueDraftOrderLine,
} from "@/lib/sushiboss/venueDraftOrderLines"

type VenueDraftLineCardProps = {
    line: VenueDraftOrderLine
    catalog: ShopProductApi[]
    /** Resolved from GET /products/{id}/options — not from the extras category listing. */
    optionProducts: ShopProductApi[]
    optionsLoading?: boolean
    /** True when this line may have add-ons (even before options finish loading). */
    supportsAddons: boolean
    locale: Locale
    expanded: boolean
    onToggleExpanded: () => void
    onChangeQty: (delta: number) => void
    onSetOptionQuantity: (optionProductId: string, groupId: string, quantity: number) => void
    onRemove?: () => void
    removeLabel?: string
    /** `timesQty` = "799 Kč × 2"; `perUnit` = "799 Kč / ks" */
    priceHint?: "timesQty" | "perUnit"
}

export function VenueDraftLineCard({
    line,
    catalog,
    optionProducts,
    optionsLoading = false,
    supportsAddons,
    locale,
    expanded,
    onToggleExpanded,
    onChangeQty,
    onSetOptionQuantity,
    onRemove,
    removeLabel,
    priceHint = "perUnit",
}: VenueDraftLineCardProps) {
    const t = useTranslation()
    const optionProductsById = new Map(catalog.map(product => [product.id, product]))
    for (const option of optionProducts) {
        optionProductsById.set(option.id, option)
    }
    const groups = sortStaffExtraOptionGroups(buildShopExtraOptionGroups(optionProducts))
    const hasResolvedAddons = groups.length > 0
    const showAddonsPanel = supportsAddons || hasResolvedAddons
    const selectedAddonCount = line.selectedOptions.reduce((sum, option) => sum + option.quantity, 0)
    const lineTotalCents = venueDraftLineTotalCents(line, optionProductsById)

    const selectedTags = line.selectedOptions
        .map(option => {
            const product = optionProductsById.get(option.optionProductId)
            if (!product) return null
            const label = productDisplayName(product, locale)
            return option.quantity > 1 ? `${label} ×${option.quantity}` : label
        })
        .filter((label): label is string => Boolean(label))

    return (
        <div className="rounded-xl border border-black/10 bg-white/70 text-sm dark:border-white/10 dark:bg-white/[0.04]">
            <div className="flex flex-wrap items-start justify-between gap-3 p-3">
                <div className="min-w-0 flex-1">
                    <p className="font-medium text-zinc-900 dark:text-zinc-100">{line.name}</p>
                    <p className="mt-0.5 text-xs text-zinc-500">
                        {priceHint === "timesQty"
                            ? `${formatCzkFromCents(line.unitPriceCents)} × ${line.quantity}`
                            : `${formatCzkFromCents(line.unitPriceCents)} / ks`}
                    </p>
                    <p className="mt-1 text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                        {formatCzkFromCents(lineTotalCents)}
                    </p>
                    {showAddonsPanel ? (
                        <button
                            type="button"
                            onClick={onToggleExpanded}
                            className="mt-1.5 text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
                        >
                            {expanded ? t.venue.addItemsHideAddons : t.venue.addItemsShowAddons}
                        </button>
                    ) : null}
                </div>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => onChangeQty(-1)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 dark:border-white/10"
                        aria-label="-"
                    >
                        <Minus size={14} />
                    </button>
                    <span className="w-6 text-center text-sm font-semibold tabular-nums">{line.quantity}</span>
                    <button
                        type="button"
                        onClick={() => onChangeQty(1)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 dark:border-white/10"
                        aria-label="+"
                    >
                        <Plus size={14} />
                    </button>
                    {onRemove && removeLabel ? (
                        <button
                            type="button"
                            onClick={onRemove}
                            className="rounded-lg px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-500/10"
                        >
                            {removeLabel}
                        </button>
                    ) : null}
                </div>
            </div>

            {selectedTags.length > 0 && !expanded ? (
                <div className="flex flex-wrap gap-1.5 border-t border-black/5 px-3 py-2 dark:border-white/5">
                    {selectedTags.map(tag => (
                        <span
                            key={tag}
                            className="rounded-full bg-sushiboss-brown/10 px-2.5 py-0.5 text-[11px] font-medium text-zinc-800 dark:text-zinc-200"
                        >
                            {tag}
                        </span>
                    ))}
                </div>
            ) : null}

            {showAddonsPanel && expanded ? (
                <div className="border-t border-black/10 dark:border-white/10">
                    <button
                        type="button"
                        onClick={onToggleExpanded}
                        className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left transition hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
                    >
                        <span className="flex min-w-0 items-center gap-2">
                            <span className="text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                                {t.venue.createOrderAddonsLabel}
                            </span>
                            {selectedAddonCount > 0 ? (
                                <span
                                    className="inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-sushiboss-brown/45 bg-gradient-to-b from-sushiboss-brown/20 to-sushiboss-brown/5 px-1 text-[10px] font-semibold tabular-nums tracking-tight text-zinc-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] ring-1 ring-black/5 dark:border-sushiboss-brown/35 dark:from-sushiboss-brown/25 dark:to-transparent dark:text-sushiboss-dust/90 dark:ring-white/[0.06]"
                                    aria-hidden
                                >
                                    {selectedAddonCount}
                                </span>
                            ) : null}
                            {optionsLoading ? (
                                <span className="text-[10px] text-zinc-500">{t.common.loading}</span>
                            ) : null}
                        </span>
                        <ChevronDown
                            size={16}
                            className="shrink-0 rotate-180 text-zinc-500 transition-transform"
                            aria-hidden
                        />
                    </button>

                    <div className="space-y-3 border-t border-black/5 px-3 pb-3 pt-2 dark:border-white/5">
                        {optionsLoading ? (
                            <p className="text-xs text-zinc-500">{t.common.loading}</p>
                        ) : !hasResolvedAddons ? (
                            <p className="text-xs text-zinc-500">{t.venue.lineAddonsNone}</p>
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
                                                const sel = line.selectedOptions.find(
                                                    o => o.optionProductId === opt.id
                                                )
                                                const qty = sel?.quantity ?? 0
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
                                                        onAdd={() =>
                                                            onSetOptionQuantity(opt.id, group.id, 1)
                                                        }
                                                        onDecrement={() =>
                                                            onSetOptionQuantity(opt.id, group.id, qty - 1)
                                                        }
                                                        onIncrement={() =>
                                                            onSetOptionQuantity(opt.id, group.id, qty + 1)
                                                        }
                                                    />
                                                )
                                            })}
                                        </div>
                                    </div>
                                )
                            })
                        )}
                    </div>
                </div>
            ) : null}
        </div>
    )
}
