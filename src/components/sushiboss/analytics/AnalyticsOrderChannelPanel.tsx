"use client"

import { useMemo } from "react"
import clsx from "clsx"
import type { ReactNode } from "react"
import type { AnalyticsTranslations } from "@/lib/i18n/types"
import {
    fillDayBuckets,
    formatCzk,
    type ShopAnalyticsOrderChannel,
} from "@/lib/sushiboss/shopAnalytics"
import { AnalyticsChannelDayChart } from "./AnalyticsCharts"

function ChannelMetric({
    label,
    value,
    accent,
}: {
    label: string
    value: string
    accent: "sky" | "violet"
}) {
    const accentClass =
        accent === "sky"
            ? "border-sky-500/15 bg-sky-500/[0.06]"
            : "border-violet-500/15 bg-violet-500/[0.06]"

    return (
        <div className={clsx("min-w-0 rounded-xl border p-2.5 sm:p-3", accentClass)}>
            <p className="text-[10px] font-medium uppercase leading-tight tracking-wide text-zinc-500 dark:text-zinc-400">
                {label}
            </p>
            <p className="mt-1 text-base font-bold tabular-nums text-zinc-900 dark:text-zinc-50 sm:text-lg">{value}</p>
        </div>
    )
}

export function AnalyticsOrderChannelPanel({
    t,
    fromDate,
    toDate,
    channel,
    heading,
    hint,
    icon,
    accent,
}: {
    t: AnalyticsTranslations
    fromDate: string
    toDate: string
    channel: ShopAnalyticsOrderChannel
    heading: string
    hint: string
    icon: ReactNode
    accent: "sky" | "violet"
}) {
    const chartData = useMemo(
        () => fillDayBuckets(fromDate, toDate, channel.ordersByDay),
        [fromDate, toDate, channel.ordersByDay],
    )

    const hasOrders = channel.ordersCreatedCount > 0
    const avgOrder =
        channel.ordersCreatedCount > 0
            ? formatCzk(Math.round(channel.totalRevenueCents / channel.ordersCreatedCount))
            : "—"

    const accentIcon =
        accent === "sky"
            ? "bg-sky-500/15 text-sky-600 dark:text-sky-300"
            : "bg-violet-500/15 text-violet-600 dark:text-violet-300"

    return (
        <div className="glass no-glass-hover min-w-0 space-y-4 rounded-2xl p-4 sm:p-5">
            <div className="flex items-start gap-3">
                <span className={clsx("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", accentIcon)}>
                    {icon}
                </span>
                <div className="min-w-0">
                    <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{heading}</h2>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{hint}</p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                <ChannelMetric
                    label={t.ordersCreatedCount}
                    value={String(channel.ordersCreatedCount)}
                    accent={accent}
                />
                <ChannelMetric label={t.avgOrderValueCard} value={avgOrder} accent={accent} />
                <ChannelMetric
                    label={t.channelTotalRevenue}
                    value={formatCzk(channel.totalRevenueCents)}
                    accent={accent}
                />
                <ChannelMetric
                    label={t.channelDeliveredCount}
                    value={String(channel.deliveredCount)}
                    accent={accent}
                />
                <ChannelMetric
                    label={t.cancelledOrdersCard}
                    value={String(channel.cancelledCount)}
                    accent={accent}
                />
            </div>

            <AnalyticsChannelDayChart
                t={t}
                data={chartData}
                hasData={hasOrders}
                title={t.ordersByDayHeading}
                embedded
                gradientId={accent === "sky" ? "channelRevGradSky" : "channelRevGradViolet"}
            />
        </div>
    )
}
