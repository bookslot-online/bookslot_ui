"use client"

import { useEffect, useId, useMemo } from "react"
import clsx from "clsx"
import { AnimatePresence, motion } from "framer-motion"
import { Bike, Check, Clock, MapPin, Store, Zap } from "lucide-react"
import { DatePicker } from "@/components/ui/DatePicker"
import { TimePicker } from "@/components/ui/TimePicker"
import { localeToBcp47Tag } from "@/lib/i18n/index"
import type { Locale, ShopCityId } from "@/lib/i18n/types"
import {
    instantFromZonedLocal,
    listFulfillmentDateYmds,
    listFulfillmentTimeSlots,
    timeZoneForShopCity,
    ymdInZone,
    type ShopFulfillmentChannel,
    type ShopFulfillmentTiming,
} from "@/lib/sushiboss/shopFulfillmentSchedule"

export type ShopFulfillmentPickerLabels = {
    title: string
    delivery: string
    deliveryHint: string
    pickup: string
    pickupHint: string
    when: string
    asap: string
    asapHint: string
    scheduled: string
    scheduledHint: string
    date: string
    time: string
    today: string
    tomorrow: string
    pickupAt: string
    noSlots: string
}

type ShopFulfillmentPickerProps = {
    cityId: ShopCityId
    locale: Locale
    channel: ShopFulfillmentChannel
    timing: ShopFulfillmentTiming
    selectedYmd: string | null
    selectedHm: string | null
    pickupAddressLine?: string | null
    labels: ShopFulfillmentPickerLabels
    onChannelChange: (channel: ShopFulfillmentChannel) => void
    onTimingChange: (timing: ShopFulfillmentTiming) => void
    onSlotChange: (ymd: string, hm: string) => void
}

function dateCardMeta(
    ymd: string,
    todayYmd: string,
    tomorrowYmd: string,
    todayLabel: string,
    tomorrowLabel: string,
    locale: string
) {
    const [y, m, d] = ymd.split("-").map(Number)
    const dt = new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1))
    const weekday =
        ymd === todayYmd
            ? todayLabel
            : ymd === tomorrowYmd
              ? tomorrowLabel
              : new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }).format(dt)
    const month = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }).format(dt)
    return { weekday, day: String(d ?? ""), month }
}

function scheduledSummary(
    ymd: string | null,
    hm: string | null,
    todayYmd: string,
    tomorrowYmd: string,
    todayLabel: string,
    tomorrowLabel: string,
    locale: string
): string | null {
    if (!ymd || !hm) return null
    const meta = dateCardMeta(ymd, todayYmd, tomorrowYmd, todayLabel, tomorrowLabel, locale)
    return `${meta.weekday} · ${hm}`
}

export function ShopFulfillmentPicker({
    cityId,
    locale,
    channel,
    timing,
    selectedYmd,
    selectedHm,
    pickupAddressLine,
    labels,
    onChannelChange,
    onTimingChange,
    onSlotChange,
}: ShopFulfillmentPickerProps) {
    const channelBgId = useId()
    const bcp47 = localeToBcp47Tag(locale)
    const tz = timeZoneForShopCity(cityId)
    const dates = useMemo(() => listFulfillmentDateYmds(cityId), [cityId])
    const todayYmd = ymdInZone(new Date(), tz)
    const tomorrowYmd = dates[1] ?? ""

    const activeYmd = selectedYmd && dates.includes(selectedYmd) ? selectedYmd : dates[0] ?? todayYmd
    const slots = useMemo(
        () => (timing === "scheduled" ? listFulfillmentTimeSlots(cityId, channel, activeYmd) : []),
        [timing, cityId, channel, activeYmd]
    )

    useEffect(() => {
        if (timing !== "scheduled") return
        if (slots.length === 0) return
        if (selectedHm && slots.includes(selectedHm)) return
        onSlotChange(activeYmd, slots[0]!)
    }, [timing, slots, selectedHm, activeYmd, onSlotChange])

    const liveWhen =
        timing === "asap"
            ? labels.asap
            : scheduledSummary(activeYmd, selectedHm, todayYmd, tomorrowYmd, labels.today, labels.tomorrow, bcp47) ??
              labels.scheduled
    const liveChannel = channel === "DELIVERY" ? labels.delivery : labels.pickup

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-500 dark:text-sushiboss-ash/85">
                    {labels.title}
                </p>
                <p className="min-w-0 text-[13px] tabular-nums text-sushiboss-brown dark:text-red-200/90 sm:truncate sm:text-right sm:text-xs">
                    {liveChannel}
                    <span className="text-zinc-400 dark:text-sushiboss-ash/70"> · </span>
                    {liveWhen}
                </p>
            </div>

            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={labels.title}>
                {(
                    [
                        {
                            id: "DELIVERY" as const,
                            title: labels.delivery,
                            hint: labels.deliveryHint,
                            Icon: Bike,
                        },
                        {
                            id: "PICKUP" as const,
                            title: labels.pickup,
                            hint: labels.pickupHint,
                            Icon: Store,
                        },
                    ] as const
                ).map(opt => {
                    const active = channel === opt.id
                    return (
                        <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => onChannelChange(opt.id)}
                            className={clsx(
                                "relative flex min-h-[4.75rem] flex-col items-start gap-2 overflow-hidden rounded-2xl border px-3 py-3 text-left transition-colors sm:min-h-[5rem] sm:px-3.5",
                                active
                                    ? "border-sushiboss-brown/55 text-zinc-900 dark:border-red-300/25 dark:text-sushiboss-dust"
                                    : "border-black/10 bg-white/50 text-zinc-700 hover:border-black/20 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:border-white/[0.12]"
                            )}
                        >
                            {active ? (
                                <motion.span
                                    layoutId={channelBgId}
                                    className="absolute inset-0 rounded-2xl bg-sushiboss-brown/[0.12] dark:bg-sushiboss-brown/20"
                                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                                    aria-hidden
                                />
                            ) : null}
                            <span className="relative z-[1] flex w-full items-start justify-between gap-2">
                                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-black/[0.04] dark:bg-white/[0.06]">
                                    <opt.Icon
                                        className="h-[18px] w-[18px] text-sushiboss-brown dark:text-red-200/90"
                                        strokeWidth={1.7}
                                        aria-hidden
                                    />
                                </span>
                                <AnimatePresence>
                                    {active ? (
                                        <motion.span
                                            initial={{ opacity: 0, scale: 0.6 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.6 }}
                                            className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sushiboss-brown text-white dark:bg-sushiboss-chestnut dark:text-sushiboss-dust"
                                        >
                                            <Check className="h-3 w-3" strokeWidth={2.4} aria-hidden />
                                        </motion.span>
                                    ) : null}
                                </AnimatePresence>
                            </span>
                            <span className="relative z-[1] min-w-0">
                                <span className="block text-sm font-semibold leading-tight">{opt.title}</span>
                                <span className="mt-0.5 block text-[11px] leading-snug text-zinc-500 dark:text-sushiboss-ash">
                                    {opt.hint}
                                </span>
                            </span>
                        </button>
                    )
                })}
            </div>

            {channel === "PICKUP" && pickupAddressLine ? (
                <div className="flex items-start gap-2.5 rounded-xl border border-black/[0.06] bg-black/[0.02] px-3 py-2.5 dark:border-white/[0.07] dark:bg-white/[0.03]">
                    <MapPin
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sushiboss-brown dark:text-red-200/80"
                        strokeWidth={1.75}
                        aria-hidden
                    />
                    <p className="min-w-0 text-sm leading-snug text-zinc-800 dark:text-sushiboss-dust">
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500 dark:text-sushiboss-ash/80">
                            {labels.pickupAt}
                        </span>
                        <span className="mt-0.5 block font-medium">{pickupAddressLine}</span>
                    </p>
                </div>
            ) : null}

            <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-500 dark:text-sushiboss-ash/85">
                    {labels.when}
                </p>
                <div
                    className="mt-2 overflow-hidden rounded-2xl border border-black/[0.08] bg-white/60 dark:border-white/[0.07] dark:bg-white/[0.03]"
                    role="radiogroup"
                    aria-label={labels.when}
                >
                    <button
                        type="button"
                        role="radio"
                        aria-checked={timing === "asap"}
                        onClick={() => onTimingChange("asap")}
                        className={clsx(
                            "flex w-full items-center gap-3 px-3.5 py-3.5 text-left transition-colors",
                            timing === "asap"
                                ? "bg-sushiboss-brown/[0.1] dark:bg-sushiboss-brown/15"
                                : "hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
                        )}
                    >
                        <span
                            className={clsx(
                                "grid h-8 w-8 shrink-0 place-items-center rounded-xl",
                                timing === "asap"
                                    ? "bg-sushiboss-brown text-white dark:bg-sushiboss-chestnut dark:text-sushiboss-dust"
                                    : "bg-black/[0.04] text-zinc-500 dark:bg-white/[0.06] dark:text-sushiboss-ash"
                            )}
                        >
                            <Zap className="h-4 w-4" strokeWidth={1.8} aria-hidden />
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold text-zinc-900 dark:text-sushiboss-dust">
                                {labels.asap}
                            </span>
                            <span className="mt-0.5 block text-[12px] leading-snug text-zinc-500 dark:text-sushiboss-ash">
                                {labels.asapHint}
                            </span>
                        </span>
                        <span
                            className={clsx(
                                "h-4 w-4 shrink-0 rounded-full border-2",
                                timing === "asap"
                                    ? "border-sushiboss-brown bg-sushiboss-brown ring-2 ring-inset ring-white dark:border-red-200 dark:bg-red-200 dark:ring-[#141a16]"
                                    : "border-black/20 dark:border-white/[0.14]"
                            )}
                            aria-hidden
                        />
                    </button>

                    <div className="h-px bg-black/[0.06] dark:bg-white/[0.06]" />

                    <div
                        className={clsx(
                            "transition-colors",
                            timing === "scheduled" ? "bg-sushiboss-brown/[0.06] dark:bg-sushiboss-brown/10" : ""
                        )}
                    >
                        <button
                            type="button"
                            role="radio"
                            aria-checked={timing === "scheduled"}
                            onClick={() => onTimingChange("scheduled")}
                            className="flex w-full items-center gap-3 px-3.5 py-3.5 text-left"
                        >
                            <span
                                className={clsx(
                                    "grid h-8 w-8 shrink-0 place-items-center rounded-xl",
                                    timing === "scheduled"
                                        ? "bg-sushiboss-brown text-white dark:bg-sushiboss-chestnut dark:text-sushiboss-dust"
                                        : "bg-black/[0.04] text-zinc-500 dark:bg-white/[0.06] dark:text-sushiboss-ash"
                                )}
                            >
                                <Clock className="h-4 w-4" strokeWidth={1.8} aria-hidden />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block text-sm font-semibold text-zinc-900 dark:text-sushiboss-dust">
                                    {labels.scheduled}
                                </span>
                                <span className="mt-0.5 block text-[12px] leading-snug text-zinc-500 dark:text-sushiboss-ash">
                                    {labels.scheduledHint}
                                </span>
                            </span>
                            <span
                                className={clsx(
                                    "h-4 w-4 shrink-0 rounded-full border-2",
                                    timing === "scheduled"
                                        ? "border-sushiboss-brown bg-sushiboss-brown ring-2 ring-inset ring-white dark:border-red-200 dark:bg-red-200 dark:ring-[#141a16]"
                                        : "border-black/20 dark:border-white/[0.14]"
                                )}
                                aria-hidden
                            />
                        </button>

                        <AnimatePresence initial={false}>
                            {timing === "scheduled" ? (
                                <motion.div
                                    key="schedule-panel"
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.22, ease: [0.25, 0.46, 0.45, 0.94] }}
                                    className="overflow-hidden"
                                >
                                    <div className="space-y-3 px-3 pb-3.5 pt-0.5 sm:px-3.5">
                                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                            <label className="block min-w-0">
                                                <span className="mb-1 block text-[11px] font-medium text-zinc-500 dark:text-sushiboss-ash">
                                                    {labels.date}
                                                </span>
                                                <DatePicker
                                                    value={activeYmd}
                                                    min={dates[0]}
                                                    max={dates[dates.length - 1]}
                                                    clearable={false}
                                                    elevated
                                                    placeholder={labels.date}
                                                    onChange={next => {
                                                        if (!next || !dates.includes(next)) return
                                                        const nextSlots = listFulfillmentTimeSlots(
                                                            cityId,
                                                            channel,
                                                            next
                                                        )
                                                        const keepHm =
                                                            selectedHm && nextSlots.includes(selectedHm)
                                                                ? selectedHm
                                                                : (nextSlots[0] ?? "")
                                                        onSlotChange(next, keepHm)
                                                    }}
                                                />
                                            </label>
                                            <label className="block min-w-0">
                                                <span className="mb-1 block text-[11px] font-medium text-zinc-500 dark:text-sushiboss-ash">
                                                    {labels.time}
                                                </span>
                                                <TimePicker
                                                    value={selectedHm && slots.includes(selectedHm) ? selectedHm : ""}
                                                    options={slots}
                                                    disabled={slots.length === 0}
                                                    placeholder={labels.time}
                                                    onChange={hm => onSlotChange(activeYmd, hm)}
                                                />
                                            </label>
                                        </div>
                                        {slots.length === 0 ? (
                                            <p className="text-xs leading-relaxed text-amber-800 dark:text-amber-300/95">
                                                {labels.noSlots}
                                            </p>
                                        ) : null}
                                    </div>
                                </motion.div>
                            ) : null}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    )
}

export function desiredReadyAtIso(
    timing: ShopFulfillmentTiming,
    cityId: string,
    ymd: string | null,
    hm: string | null
): string | undefined {
    if (timing !== "scheduled" || !ymd || !hm) return undefined
    return instantFromZonedLocal(ymd, hm, timeZoneForShopCity(cityId))
}
