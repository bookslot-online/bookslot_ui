"use client"

import type { DeliveryQuote } from "@/lib/sushiboss/deliveryQuote"
import { formatDeliveryMoneyFromCents } from "@/lib/sushiboss/deliveryQuote"
import { InfoTooltip } from "@/components/sushiboss/InfoTooltip"

export function DeliveryFeeSummaryLine({
    quote,
    label,
    tooltip,
}: {
    quote: DeliveryQuote
    label: string
    tooltip: string | null
}) {
    if (quote.status !== "ok") return null

    const amount = formatDeliveryMoneyFromCents(quote.deliveryFeeCents, quote.currency)

    return (
        <div className="flex items-center justify-between gap-2 text-sm text-zinc-700 dark:text-sushiboss-ash">
            <span className="flex min-w-0 items-center gap-1.5">
                <span>{label}</span>
                {tooltip ? <InfoTooltip text={tooltip} /> : null}
            </span>
            <span className="shrink-0 tabular-nums font-medium text-zinc-900 dark:text-sushiboss-dust">{amount}</span>
        </div>
    )
}
