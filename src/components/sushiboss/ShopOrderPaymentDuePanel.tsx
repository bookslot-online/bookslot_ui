"use client"

import { useCallback, useEffect, useState } from "react"
import clsx from "clsx"
import { LuxuryCheckbox } from "@/components/ui/LuxuryCheckbox"
import { formatCzkFromCents } from "@/lib/sushiboss/shopApi"
import { formatCzkCentsForInput, parseCzkInputToCents } from "@/lib/sushiboss/shopCashChange"
import {
    orderCardSurchargeDueCents,
    orderCashCreditDueCents,
    orderCashRefundedToCustomerCents,
    orderCollectOnDeliveryDueCents,
    orderHasCardSurchargeDue,
    orderPaidOnlineCents,
    orderTotalCents,
    type ShopOrderPaymentDueInput,
} from "@/lib/sushiboss/shopOrderPaymentDue"
import { isCollectOnDeliveryPayment } from "@/lib/sushiboss/shopPaymentMethods"

type ShopOrderPaymentDuePanelProps = {
    order: ShopOrderPaymentDueInput
    labels: {
        paidOnline: string
        collectAtDelivery: string
        orderTotal: string
        surchargeBadge: string
        cashTendered: string
        changeDue: string
        cashTenderedInsufficient: string
        surchargeCollected: string
        cashCreditDue?: string
        cashCreditDueHint?: string
        cashCreditReturnedCheckbox?: string
        cashCreditReturnedDone?: string
    }
    /** Courier view uses a larger collect amount for visibility. */
    variant?: "venue" | "courier"
    className?: string
    /** Renders inside a parent card (venue payment column) without its own frame. */
    embedded?: boolean
    /** Hide order total footer — venue shows it once in the items breakdown. */
    hideFooterTotal?: boolean
    /** Cash/terminal collect: skip hero box when it equals order total (shown in items). */
    compactCashCollect?: boolean
    cashTenderedEditable?: boolean
    cashTenderedSaving?: boolean
    onCashTenderedSave?: (cents: number) => Promise<void>
    staffCashCredit?: boolean
    cashCreditSaving?: boolean
    onCashCreditReturnedChange?: (returned: boolean) => Promise<void>
}

function PaymentRow({
    label,
    value,
    emphasis = false,
    large = false,
}: {
    label: string
    value: string
    emphasis?: boolean
    large?: boolean
}) {
    return (
        <div className="flex items-baseline justify-between gap-3">
            <span
                className={clsx(
                    "text-zinc-500 dark:text-zinc-400",
                    emphasis ? "text-sm font-medium text-zinc-700 dark:text-zinc-300" : "text-sm"
                )}
            >
                {label}
            </span>
            <span
                className={clsx(
                    "shrink-0 tabular-nums",
                    large
                        ? "text-xl font-bold text-zinc-900 dark:text-zinc-100"
                        : emphasis
                          ? "text-sm font-semibold text-zinc-900 dark:text-zinc-100"
                          : "text-sm font-medium text-zinc-900 dark:text-zinc-100"
                )}
            >
                {value}
            </span>
        </div>
    )
}

function CollectDueHighlight({
    label,
    value,
    large = false,
    subtle = false,
}: {
    label: string
    value: string
    large?: boolean
    subtle?: boolean
}) {
    return (
        <div
            className={clsx(
                subtle
                    ? "border-l-2 border-black/15 py-1 pl-3 dark:border-white/20"
                    : "rounded-lg border border-black/10 bg-black/[0.03] px-3.5 py-2.5 dark:border-white/10 dark:bg-white/[0.06]"
            )}
        >
            <div className="flex items-center justify-between gap-3">
                <span
                    className={clsx(
                        "font-medium text-zinc-600 dark:text-zinc-300",
                        subtle ? "text-sm" : "text-sm"
                    )}
                >
                    {label}
                </span>
                <span
                    className={clsx(
                        "shrink-0 tabular-nums font-semibold text-zinc-900 dark:text-zinc-100",
                        large ? "text-2xl font-bold" : subtle ? "text-base" : "text-lg"
                    )}
                >
                    {value}
                </span>
            </div>
        </div>
    )
}

function cashTenderedInsufficient(
    order: ShopOrderPaymentDueInput,
    tenderedCents: number | null | undefined
): boolean {
    if (order.paymentMethod !== "CASH_ON_DELIVERY" || order.paymentStatus === "PAID") return false
    if (tenderedCents == null) return false
    return tenderedCents < orderTotalCents(order)
}

export function ShopOrderPaymentDuePanel({
    order,
    labels,
    variant = "venue",
    className = "",
    embedded = false,
    hideFooterTotal = false,
    compactCashCollect = false,
    cashTenderedEditable = false,
    cashTenderedSaving = false,
    onCashTenderedSave,
    staffCashCredit = false,
    cashCreditSaving = false,
    onCashCreditReturnedChange,
}: ShopOrderPaymentDuePanelProps) {
    const total = orderTotalCents(order)
    const paidOnline = orderPaidOnlineCents(order)
    const cardSurcharge = orderCardSurchargeDueCents(order)
    const hasCardSurcharge = orderHasCardSurchargeDue(order)
    const collectDue = orderCollectOnDeliveryDueCents(order)
    const surchargeCollected = Boolean(order.surchargeCollectedAt)
    const cashCreditDue = staffCashCredit ? orderCashCreditDueCents(order) : 0
    const cashRefunded = staffCashCredit ? orderCashRefundedToCustomerCents(order) : 0
    const showCashCreditDue = cashCreditDue > 0
    const showCashCreditDone = cashCreditDue === 0 && cashRefunded > 0 && !hasCardSurcharge
    const cashEditable = cashTenderedEditable && order.paymentMethod === "CASH_ON_DELIVERY"

    const [cashInput, setCashInput] = useState(() =>
        order.cashTenderedCents != null ? formatCzkCentsForInput(order.cashTenderedCents) : ""
    )

    useEffect(() => {
        if (order.cashTenderedCents != null) {
            setCashInput(formatCzkCentsForInput(order.cashTenderedCents))
        }
    }, [order.cashTenderedCents])

    const parsedCashTendered = parseCzkInputToCents(cashInput)
    const effectiveCashTendered =
        cashEditable && parsedCashTendered != null ? parsedCashTendered : order.cashTenderedCents

    const cashInsufficient = cashTenderedInsufficient(order, effectiveCashTendered)
    const showCardBlock = hasCardSurcharge || surchargeCollected
    const showCollectBlock = collectDue > 0
    const showCashDetails =
        isCollectOnDeliveryPayment(order.paymentMethod) &&
        effectiveCashTendered != null &&
        collectDue > 0

    const commitCashTendered = useCallback(async () => {
        if (!cashEditable || !onCashTenderedSave || cashTenderedSaving) return
        const parsed = parseCzkInputToCents(cashInput)
        if (parsed == null) {
            if (order.cashTenderedCents != null) {
                setCashInput(formatCzkCentsForInput(order.cashTenderedCents))
            }
            return
        }
        if (parsed === order.cashTenderedCents) return
        await onCashTenderedSave(parsed)
    }, [cashEditable, cashInput, cashTenderedSaving, onCashTenderedSave, order.cashTenderedCents])

    if (compactCashCollect && !showCardBlock && !showCashDetails && !cashInsufficient && !showCashCreditDue && !showCashCreditDone) {
        return null
    }

    if (!showCardBlock && !showCollectBlock && !cashInsufficient && !showCashCreditDue && !showCashCreditDone) {
        return null
    }

    const isCourier = variant === "courier"
    const showCollectHighlight = showCollectBlock && !(compactCashCollect && !showCardBlock)

    const content = (
        <div className="space-y-2.5">
            {showCashCreditDue || showCashCreditDone ? (
                <div
                    className={clsx(
                        "rounded-xl border px-3 py-2.5",
                        showCashCreditDue
                            ? "border-sushiboss-brown/40 bg-sushiboss-brown/15 dark:border-red-300/30 dark:bg-sushiboss-brown/20"
                            : "border-black/10 bg-black/[0.03] dark:border-white/10 dark:bg-white/[0.06]"
                    )}
                >
                    {showCashCreditDue ? (
                        <>
                            <div className="flex items-start justify-between gap-3">
                                <p className="text-sm font-semibold text-sushiboss-brown dark:text-red-100">
                                    {labels.cashCreditDue ?? ""}
                                </p>
                                <span className="shrink-0 text-lg font-bold tabular-nums text-sushiboss-brown dark:text-red-50">
                                    {formatCzkFromCents(cashCreditDue)}
                                </span>
                            </div>
                            {labels.cashCreditDueHint ? (
                                <p className="mt-1 text-xs leading-snug text-sushiboss-brown/90 dark:text-red-100/80">
                                    {labels.cashCreditDueHint}
                                </p>
                            ) : null}
                            {onCashCreditReturnedChange && labels.cashCreditReturnedCheckbox ? (
                                <label className="mt-2.5 flex cursor-pointer items-start gap-2.5">
                                    <LuxuryCheckbox
                                        checked={false}
                                        disabled={cashCreditSaving}
                                        onChange={next => {
                                            if (next) void onCashCreditReturnedChange(true)
                                        }}
                                        aria-label={labels.cashCreditReturnedCheckbox.replace(
                                            "{amount}",
                                            formatCzkFromCents(cashCreditDue)
                                        )}
                                    />
                                    <span className="text-sm leading-snug text-sushiboss-brown dark:text-red-50">
                                        {labels.cashCreditReturnedCheckbox.replace(
                                            "{amount}",
                                            formatCzkFromCents(cashCreditDue)
                                        )}
                                    </span>
                                </label>
                            ) : null}
                        </>
                    ) : onCashCreditReturnedChange && labels.cashCreditReturnedDone ? (
                        <label className="flex cursor-pointer items-start gap-2.5">
                            <LuxuryCheckbox
                                checked
                                disabled={cashCreditSaving}
                                onChange={next => {
                                    if (!next) void onCashCreditReturnedChange(false)
                                }}
                                aria-label={labels.cashCreditReturnedDone.replace(
                                    "{amount}",
                                    formatCzkFromCents(cashRefunded)
                                )}
                            />
                            <span className="text-sm leading-snug text-zinc-800 dark:text-zinc-200">
                                {labels.cashCreditReturnedDone.replace(
                                    "{amount}",
                                    formatCzkFromCents(cashRefunded)
                                )}
                            </span>
                        </label>
                    ) : (
                        <p className="text-sm text-zinc-700 dark:text-zinc-200">
                            {(labels.cashCreditReturnedDone ?? "").replace(
                                "{amount}",
                                formatCzkFromCents(cashRefunded)
                            )}
                        </p>
                    )}
                </div>
            ) : null}

            {showCardBlock ? (
                <div className="space-y-2">
                    <PaymentRow label={labels.paidOnline} value={formatCzkFromCents(paidOnline)} />
                    {hasCardSurcharge ? (
                        <CollectDueHighlight
                            label={labels.collectAtDelivery}
                            value={formatCzkFromCents(cardSurcharge)}
                            large={isCourier}
                        />
                    ) : surchargeCollected ? (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">{labels.surchargeCollected}</p>
                    ) : null}
                </div>
            ) : null}

            {showCollectHighlight ? (
                <div
                    className={clsx(
                        "space-y-2",
                        showCardBlock && "border-t border-black/10 pt-2.5 dark:border-white/10"
                    )}
                >
                    <CollectDueHighlight
                        label={labels.collectAtDelivery}
                        value={formatCzkFromCents(collectDue)}
                        large={isCourier}
                        subtle={compactCashCollect && !showCardBlock}
                    />
                </div>
            ) : null}

            {showCashDetails ? (
                <div
                    className={clsx(
                        "space-y-1.5",
                        (showCardBlock || showCollectHighlight) &&
                            "border-t border-black/10 pt-2.5 dark:border-white/10"
                    )}
                >
                    {cashEditable ? (
                        <div className="flex items-center justify-between gap-3">
                            <label className="text-sm text-zinc-500 dark:text-zinc-400" htmlFor="cash-tendered-input">
                                {labels.cashTendered}
                            </label>
                            <div className="flex items-center gap-1.5">
                                <input
                                    id="cash-tendered-input"
                                    type="text"
                                    inputMode="decimal"
                                    value={cashInput}
                                    disabled={cashTenderedSaving}
                                    onChange={(e) => setCashInput(e.target.value)}
                                    onBlur={() => void commitCashTendered()}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            e.preventDefault()
                                            void commitCashTendered()
                                        }
                                    }}
                                    className={clsx(
                                        "h-8 w-24 rounded-md border border-black/15 bg-white/90 px-2 text-right text-sm font-medium tabular-nums text-zinc-900",
                                        "focus:border-rose-500/50 focus:outline-none focus:ring-1 focus:ring-rose-500/30",
                                        "disabled:opacity-50 dark:border-white/15 dark:bg-white/10 dark:text-zinc-100"
                                    )}
                                />
                                <span className="text-xs text-zinc-500">Kč</span>
                            </div>
                        </div>
                    ) : (
                        <PaymentRow
                            label={labels.cashTendered}
                            value={formatCzkFromCents(effectiveCashTendered ?? 0)}
                        />
                    )}
                    {!cashInsufficient && (effectiveCashTendered ?? 0) > total ? (
                        <PaymentRow
                            label={labels.changeDue}
                            value={formatCzkFromCents((effectiveCashTendered ?? 0) - total)}
                            emphasis
                        />
                    ) : null}
                </div>
            ) : null}

            {cashInsufficient ? (
                <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-2 text-xs leading-snug text-rose-900 dark:text-rose-200">
                    {labels.cashTenderedInsufficient
                        .replace("{tendered}", formatCzkFromCents(effectiveCashTendered ?? 0))
                        .replace("{total}", formatCzkFromCents(total))}
                </p>
            ) : null}

            {!hideFooterTotal && (hasCardSurcharge || showCollectBlock) && total > 0 ? (
                <div className="flex justify-between gap-3 border-t border-black/10 pt-2 text-xs text-zinc-500 dark:border-white/10 dark:text-zinc-400">
                    <span>{labels.orderTotal}</span>
                    <span className="tabular-nums font-medium text-zinc-700 dark:text-zinc-300">
                        {formatCzkFromCents(total)}
                    </span>
                </div>
            ) : null}
        </div>
    )

    if (embedded) {
        return <div className={clsx("mt-3 border-t border-black/10 pt-3 dark:border-white/10", className)}>{content}</div>
    }

    return (
        <div
            className={clsx(
                "rounded-xl border border-black/10 bg-white/60 text-sm dark:border-white/10 dark:bg-white/5",
                className
            )}
        >
            <div className="p-3">{content}</div>
        </div>
    )
}
