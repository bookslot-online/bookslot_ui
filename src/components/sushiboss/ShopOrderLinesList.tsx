"use client"

import type { ReactNode } from "react"
import clsx from "clsx"
import { formatCzkFromCents } from "@/lib/sushiboss/shopApi"
import { pickLocalized } from "@/lib/sushiboss/catalogLocale"
import {
    orderAddedAfterPaymentCount,
    orderLineMarkedAddedAfterPayment,
    type ShopOrderLineDueInput,
    type ShopOrderLineOptionDueInput,
} from "@/lib/sushiboss/shopOrderPaymentDue"
import { ShopDueAtDeliveryBadge } from "@/components/sushiboss/ShopDueAtDeliveryBadge"
import { ORDER_SUMMARY_ROW_DIVIDE, ORDER_SUMMARY_ROW_DIVIDER } from "@/components/sushiboss/ShopOrderTotalsBreakdown"

export type ShopOrderLineOptionDisplay = ShopOrderLineOptionDueInput & {
    names?: Record<string, string>
}

export type ShopOrderLineDisplay = ShopOrderLineDueInput & {
    productId: string
    quantity: number
    unitPriceCents: number
    nameSnapshot: string
    names?: Record<string, string>
    packedByVenue?: boolean
    selectedOptions?: ShopOrderLineOptionDisplay[] | null
}

type ShopOrderLinesListLabels = {
    itemDueAtDelivery: string
    itemsAddedAfterPaymentDue: string
}

type ShopOrderLinesListProps = {
    lines: ShopOrderLineDisplay[]
    labels: ShopOrderLinesListLabels
    /** Show per-line due hints while a card surcharge is still outstanding. */
    dueBadgesActive?: boolean
    locale?: string
    useLocalizedNames?: boolean
    className?: string
    renderLineLeading?: (line: ShopOrderLineDisplay, lineIdx: number) => ReactNode
    renderLineTrailing?: (line: ShopOrderLineDisplay, lineIdx: number) => ReactNode
}

function lineDisplayName(
    line: ShopOrderLineDisplay,
    locale: string | undefined,
    useLocalizedNames: boolean
): string {
    if (useLocalizedNames && locale) {
        return pickLocalized(line.names, locale) ?? line.nameSnapshot
    }
    return line.nameSnapshot
}

function optionDisplayName(option: ShopOrderLineOptionDisplay, locale: string | undefined, useLocalizedNames: boolean): string {
    if (useLocalizedNames && locale) {
        return pickLocalized(option.names, locale) ?? option.optionNameSnapshot ?? option.optionId ?? ""
    }
    return option.optionNameSnapshot ?? option.optionId ?? ""
}

export function ShopOrderLinesList({
    lines,
    labels,
    dueBadgesActive = false,
    locale,
    useLocalizedNames = false,
    className,
    renderLineLeading,
    renderLineTrailing,
}: ShopOrderLinesListProps) {
    const addedAfterCount = orderAddedAfterPaymentCount(lines)
    const showBanner = dueBadgesActive && addedAfterCount > 0

    return (
        <div className={className}>
            {showBanner ? (
                <div
                    className="mb-3 rounded-lg border border-amber-500/25 bg-amber-500/8 px-3 py-2 text-xs leading-snug text-amber-950 dark:border-amber-400/20 dark:bg-amber-500/10 dark:text-amber-100"
                >
                    {labels.itemsAddedAfterPaymentDue.replace("{count}", String(addedAfterCount))}
                </div>
            ) : null}
            <ul className={clsx("divide-y border-b", ORDER_SUMMARY_ROW_DIVIDE, ORDER_SUMMARY_ROW_DIVIDER)}>
                {lines.map((line, lineIdx) => {
                    const lineAddons = (line.selectedOptions ?? []).filter((o) => Boolean(o.optionId))
                    const lineDue = dueBadgesActive && orderLineMarkedAddedAfterPayment(line)
                    const name = lineDisplayName(line, locale, useLocalizedNames)
                    const trailing = renderLineTrailing?.(line, lineIdx)

                    return (
                        <li
                            key={`${line.productId}-${lineIdx}`}
                            className={clsx(
                                "py-2.5 first:pt-0",
                                lineDue && "border-l-2 border-amber-500/55 pl-3 -ml-px"
                            )}
                        >
                            <div className="flex items-start gap-2.5 sm:gap-3">
                                {renderLineLeading ? (
                                    <div className="shrink-0 self-start">{renderLineLeading(line, lineIdx)}</div>
                                ) : null}
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-start justify-between gap-3">
                                        <p className="min-w-0 text-[15px] font-medium leading-snug text-zinc-900 dark:text-zinc-100">
                                            <span>{name}</span>
                                            <span className="ml-2 inline-flex align-middle rounded-md bg-zinc-900/8 px-2 py-0.5 text-xs font-semibold tabular-nums text-zinc-700 dark:bg-white/12 dark:text-zinc-200">
                                                × {line.quantity}
                                            </span>
                                        </p>
                                        {trailing == null ? (
                                            <span
                                                className="shrink-0 tabular-nums text-[15px] font-medium text-zinc-800 dark:text-zinc-200"
                                            >
                                                {formatCzkFromCents(line.unitPriceCents * line.quantity)}
                                            </span>
                                        ) : null}
                                    </div>
                                    {lineDue && line.addedAfterPayment ? (
                                        <div className="mt-1">
                                            <ShopDueAtDeliveryBadge
                                                label={labels.itemDueAtDelivery}
                                                variant="subtle"
                                            />
                                        </div>
                                    ) : null}
                                    {lineAddons.length > 0 ? (
                                        <ul className="mt-2 space-y-1 border-l border-black/10 pl-3 dark:border-white/10">
                                            {lineAddons.map((o, i) => (
                                                <li
                                                    key={`${o.optionId}-${i}`}
                                                    className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-zinc-600 dark:text-zinc-400"
                                                >
                                                    <span>
                                                        {optionDisplayName(o, locale, useLocalizedNames)}
                                                        {o.quantity && o.quantity > 1 ? ` ×${o.quantity}` : ""}
                                                    </span>
                                                    {dueBadgesActive && o.addedAfterPayment ? (
                                                        <ShopDueAtDeliveryBadge
                                                            label={labels.itemDueAtDelivery}
                                                            variant="subtle"
                                                        />
                                                    ) : null}
                                                </li>
                                            ))}
                                        </ul>
                                    ) : null}
                                </div>
                                {trailing != null ? (
                                    <div className="flex shrink-0 items-center gap-2 self-start">{trailing}</div>
                                ) : null}
                            </div>
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}
