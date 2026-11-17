"use client"

import clsx from "clsx"
import type { ReactNode } from "react"
import { Bike, Store, Zap } from "lucide-react"
import { timeZoneForShopCity } from "@/lib/sushiboss/shopFulfillmentSchedule"

export type ShopOrderFulfillmentCardLabels = {
    sectionTitle: string
    pickup: string
    delivery: string
    asap: string
    readyAt: string
}

type ShopOrderFulfillmentCardProps = {
    channel?: string | null
    desiredReadyAt?: string | null
    cityId: string
    locale: string
    labels: ShopOrderFulfillmentCardLabels
    className?: string
    action?: ReactNode
}

function scheduleParts(iso: string, locale: string, cityId: string) {
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return null
    const timeZone = timeZoneForShopCity(cityId)
    return {
        date: new Intl.DateTimeFormat(locale, {
            weekday: "short",
            day: "numeric",
            month: "short",
            timeZone,
        }).format(d),
        time: new Intl.DateTimeFormat(locale, {
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
            timeZone,
        }).format(d),
    }
}

export function ShopOrderFulfillmentCard({
    channel,
    desiredReadyAt,
    cityId,
    locale,
    labels,
    className = "",
    action,
}: ShopOrderFulfillmentCardProps) {
    const pickup = channel === "PICKUP"
    const parts = desiredReadyAt ? scheduleParts(desiredReadyAt, locale, cityId) : null
    const ChannelIcon = pickup ? Store : Bike

    return (
        <div
            className={clsx(
                "flex w-full max-w-full items-center justify-between gap-2.5 rounded-2xl border border-black/10 bg-white/80 px-2.5 py-2 sm:inline-flex sm:w-auto sm:justify-start dark:border-white/10 dark:bg-[#141a16]",
                className
            )}
            aria-label={labels.sectionTitle}
        >
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-sushiboss-brown/15 px-2 py-1.5 text-sm font-medium text-sushiboss-brown dark:bg-sushiboss-brown/25 dark:text-red-100">
                <ChannelIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} aria-hidden />
                {pickup ? labels.pickup : labels.delivery}
            </span>

            <span className="hidden h-4 w-px shrink-0 bg-black/10 sm:block dark:bg-white/15" aria-hidden />

            {parts ? (
                <span className="flex min-w-0 items-baseline gap-2 pr-1">
                    <span className="text-[1.35rem] font-semibold leading-none tabular-nums tracking-tight text-zinc-900 dark:text-sushiboss-dust">
                        {parts.time}
                    </span>
                    <span className="truncate text-sm text-zinc-500 dark:text-sushiboss-ash">
                        {parts.date}
                    </span>
                </span>
            ) : (
                <span className="flex min-w-0 items-center gap-1.5 pr-1 text-sm font-medium text-zinc-800 dark:text-sushiboss-dust">
                    <Zap className="h-3.5 w-3.5 shrink-0 text-sushiboss-brown dark:text-red-200/90" strokeWidth={1.8} aria-hidden />
                    {labels.asap}
                </span>
            )}
            {action ? <span className="shrink-0">{action}</span> : null}
        </div>
    )
}
