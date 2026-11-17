"use client"

import clsx from "clsx"
import { formatCzkFromCents } from "@/lib/sushiboss/shopApi"
import { orderHasPromoDiscount, type ShopOrderTotalsApi } from "@/lib/sushiboss/shopOrderTotals"

/** Dim row separators — positions, delivery, promo, etc. */
export const ORDER_SUMMARY_ROW_DIVIDER =
    "border-black/10 dark:border-white/10"

export const ORDER_SUMMARY_ROW_DIVIDE =
    "divide-black/10 dark:divide-white/10"

/** Bright separator immediately above the order total row. */
export const ORDER_SUMMARY_TOTAL_DIVIDER =
    "border-black/40 dark:border-white/45"

type ShopOrderTotalsBreakdownProps = {
    totals: ShopOrderTotalsApi | null | undefined
    deliveryFeeLabel: string
    promoLabel: string
    totalLabel: string
    className?: string
    collectDueCents?: number
    collectDueLabel?: string
}

function BreakdownRow({
    label,
    value,
    muted = false,
    emphasis = false,
}: {
    label: string
    value: string
    muted?: boolean
    emphasis?: boolean
}) {
    return (
        <div className="flex items-baseline justify-between gap-3 py-2.5">
            <span
                className={
                    emphasis
                        ? "font-semibold text-zinc-900 dark:text-zinc-100"
                        : muted
                          ? "text-sm text-zinc-500 dark:text-zinc-400"
                          : "text-sm text-zinc-600 dark:text-zinc-300"
                }
            >
                {label}
            </span>
            <span
                className={
                    emphasis
                        ? "shrink-0 text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-100"
                        : "shrink-0 text-sm tabular-nums text-zinc-800 dark:text-zinc-200"
                }
            >
                {value}
            </span>
        </div>
    )
}

/** Delivery fee, promo discount, optional collect-at-delivery, and total — shared order views. */
export function ShopOrderTotalsBreakdown({
    totals,
    deliveryFeeLabel,
    promoLabel,
    totalLabel,
    className = "",
    collectDueCents,
    collectDueLabel,
}: ShopOrderTotalsBreakdownProps) {
    if (!totals) return null

    const showCollectDue = collectDueCents != null && collectDueCents > 0 && collectDueLabel
    const rowsBeforeTotal: Array<{ key: string; label: string; value: string; muted?: boolean }> = []

    if ((totals.deliveryFeeCents ?? 0) > 0) {
        rowsBeforeTotal.push({
            key: "delivery",
            label: deliveryFeeLabel,
            value: formatCzkFromCents(totals.deliveryFeeCents),
        })
    }
    if (orderHasPromoDiscount(totals)) {
        rowsBeforeTotal.push({
            key: "promo",
            label:
                promoLabel + (totals.promoCode?.trim() ? ` (${totals.promoCode.trim()})` : ""),
            value: `−${formatCzkFromCents(totals.discountCents ?? 0)}`,
        })
    }
    if (showCollectDue) {
        rowsBeforeTotal.push({
            key: "collect-due",
            label: collectDueLabel!,
            value: formatCzkFromCents(collectDueCents!),
            muted: true,
        })
    }

    return (
        <div className={className}>
            {rowsBeforeTotal.map((row, index) => (
                <div
                    key={row.key}
                    className={clsx(index > 0 && `border-t ${ORDER_SUMMARY_ROW_DIVIDER}`)}
                >
                    <BreakdownRow label={row.label} value={row.value} muted={row.muted} />
                </div>
            ))}
            <div className={clsx(`border-t ${ORDER_SUMMARY_TOTAL_DIVIDER}`)}>
                <BreakdownRow
                    label={totalLabel}
                    value={formatCzkFromCents(totals.totalCents)}
                    emphasis
                />
            </div>
        </div>
    )
}
