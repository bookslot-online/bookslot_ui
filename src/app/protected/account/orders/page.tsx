"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { ChevronDown } from "lucide-react"
import clsx from "clsx"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { getLocale, localeToBcp47Tag } from "@/lib/i18n"
import { fetchJSON } from "@/lib/api"
import { formatCzkFromCents } from "@/lib/sushiboss/shopApi"
import {
    shopFulfillmentLabel,
    shopPaymentMethodLabel,
    shopPaymentStatusLabel,
} from "@/lib/sushiboss/shopOrderLabels"
import { ShopOrderTotalsBreakdown } from "@/components/sushiboss/ShopOrderTotalsBreakdown"
import { ShopOrderPaymentDuePanel } from "@/components/sushiboss/ShopOrderPaymentDuePanel"
import { ShopOrderDeliveryCard } from "@/components/sushiboss/ShopOrderDeliveryCard"
import { ShopOrderFulfillmentCard } from "@/components/sushiboss/ShopOrderFulfillmentCard"
import { ShopOrderLinesList } from "@/components/sushiboss/ShopOrderLinesList"
import { DatePicker } from "@/components/ui/DatePicker"
import {
    boundsForPreset,
    localYMD,
    type RangePreset,
} from "@/lib/sushiboss/shopAnalytics"
import {
    orderCardSurchargeDueCents,
    orderHasCardSurchargeDue,
    orderItemDueBadgesActive,
} from "@/lib/sushiboss/shopOrderPaymentDue"
import type { ShopOrderTotalsApi } from "@/lib/sushiboss/shopOrderTotals"
import { tryCanonicalShopCityId } from "@/lib/i18n/types"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

const ORDER_DATE_PRESETS: RangePreset[] = ["today", "7d", "30d", "90d"]

type ShopOrderLineOptionApi = {
    optionId?: string
    optionNameSnapshot?: string
    quantity?: number
    addedAfterPayment?: boolean
    names?: Record<string, string>
}

type ShopOrderLineApi = {
    productId: string
    quantity: number
    unitPriceCents: number
    nameSnapshot: string
    names?: Record<string, string>
    addedAfterPayment?: boolean
    selectedOptions?: ShopOrderLineOptionApi[]
}

type ShopOrderDeliveryApi = {
    line1?: string | null
    line2?: string | null
    city?: string | null
    postalCode?: string | null
    country?: string | null
    note?: string | null
}

type ShopOrderApi = {
    id: string
    createdAt?: unknown
    updatedAt?: unknown
    cityId: string
    paymentMethod: string
    paymentStatus: string
    fulfillmentStatus: string
    items: ShopOrderLineApi[]
    totals: ShopOrderTotalsApi | null
    paidAmountCents?: number
    surchargeDueAtDelivery?: boolean
    surchargeCollectedAt?: string | null
    assignedCourierLogin?: string | null
    deliveryAddress?: ShopOrderDeliveryApi | null
    cashTenderedCents?: number | null
    fulfillmentChannel?: string | null
    desiredReadyAt?: string | null
}

function parseOrderDate(raw: unknown): Date | null {
    if (raw == null) return null
    if (typeof raw === "number") {
        if (!Number.isFinite(raw) || raw === 0) return null
        const ms = raw > 0 && raw < 1e12 ? raw * 1000 : raw
        const d = new Date(ms)
        return Number.isNaN(d.getTime()) ? null : d
    }
    if (typeof raw === "string") {
        const t = raw.trim()
        if (!t || t === "0") return null
        const d = new Date(t)
        return Number.isNaN(d.getTime()) ? null : d
    }
    if (Array.isArray(raw) && raw.length >= 3) {
        const y = Number(raw[0])
        const mo = Number(raw[1])
        const day = Number(raw[2])
        const h = raw.length > 3 ? Number(raw[3]) : 0
        const mi = raw.length > 4 ? Number(raw[4]) : 0
        const s = raw.length > 5 ? Number(raw[5]) : 0
        if (!Number.isFinite(y) || !Number.isFinite(mo) || !Number.isFinite(day)) return null
        const d = new Date(y, mo - 1, day, h, mi, s)
        return Number.isNaN(d.getTime()) ? null : d
    }
    return null
}

function isLikelyInvalidEpoch(d: Date): boolean {
    return d.getUTCFullYear() === 1970 && d.getUTCMonth() === 0 && d.getUTCDate() <= 1
}

function pickOrderDisplayDate(order: ShopOrderApi): Date | null {
    const candidates = [parseOrderDate(order.createdAt), parseOrderDate(order.updatedAt)]
    for (const d of candidates) {
        if (d && !isLikelyInvalidEpoch(d)) return d
    }
    return null
}

function shortOrderId(id: string): string {
    const compact = id.replace(/-/g, "")
    return compact.length <= 8 ? compact : compact.slice(-8)
}

function orderMatchesPeriod(order: ShopOrderApi, fromDate: string, toDate: string): boolean {
    const placed = pickOrderDisplayDate(order)
    if (!placed) return true
    const ymd = localYMD(placed)
    return ymd >= fromDate && ymd <= toDate
}

/**
 * Desktop: exactly 8 columns — id | time | place | pay type | pay status | order status | total | chevron.
 * Avoid minmax(0,…) on time: it lets the track shrink to 0 and overlap the next cell.
 */
const ORDERS_GRID_CLASS =
    "lg:grid lg:w-full lg:grid-cols-[7rem_12rem_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(5.5rem,max-content)_2.25rem] lg:items-center lg:gap-x-3"

export default function AccountOrdersPage() {
    const t = useTranslation()
    const a = t.analytics
    const initialRange = useMemo(() => boundsForPreset("30d"), [])
    const [fromDate, setFromDate] = useState(initialRange.from)
    const [toDate, setToDate] = useState(initialRange.to)
    const [activePreset, setActivePreset] = useState<RangePreset | null>("30d")
    const [orders, setOrders] = useState<ShopOrderApi[]>([])
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState<string | null>(null)
    const [openById, setOpenById] = useState<Record<string, boolean>>({})

    const cityLabel = useCallback(
        (cityId: string) => {
            const key = tryCanonicalShopCityId(cityId)
            if (key) return t.shop.cities[key]
            return cityId
        },
        [t.shop.cities]
    )

    const load = useCallback(async () => {
        setLoading(true)
        setLoadError(null)
        try {
            const list = await fetchJSON<ShopOrderApi[]>(`${API_BASE}/api/v1/shop/orders/me`)
            setOrders(Array.isArray(list) ? list : [])
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : t.profile.ordersLoadError
            setLoadError(msg)
            setOrders([])
        } finally {
            setLoading(false)
        }
    }, [t.profile.ordersLoadError])

    useEffect(() => {
        void load()
    }, [load])

    const filteredOrders = useMemo(
        () => orders.filter(order => orderMatchesPeriod(order, fromDate, toDate)),
        [orders, fromDate, toDate]
    )

    const locale = typeof window !== "undefined" ? getLocale() : "uk"
    const dateFmt = new Intl.DateTimeFormat(locale === "pt-BR" ? "pt-BR" : locale, {
        dateStyle: "short",
        timeStyle: "short",
    })

    const toggleOpen = (id: string) => {
        setOpenById(prev => ({ ...prev, [id]: !prev[id] }))
    }

    const applyPreset = (preset: RangePreset) => {
        const bounds = boundsForPreset(preset)
        setActivePreset(preset)
        setFromDate(bounds.from)
        setToDate(bounds.to)
    }

    const onFromChange = (value: string) => {
        setFromDate(value)
        setActivePreset(null)
    }

    const onToChange = (value: string) => {
        setToDate(value)
        setActivePreset(null)
    }

    const presetLabel = (preset: RangePreset) => {
        if (preset === "today") return a.presetToday
        if (preset === "7d") return a.preset7d
        if (preset === "30d") return a.preset30d
        return a.preset90d
    }

    return (
        <div className="relative glass no-glass-hover p-4 sm:p-6 shadow-none">
            <div className="mb-4 flex flex-wrap items-end gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    {ORDER_DATE_PRESETS.map(preset => (
                        <button
                            key={preset}
                            type="button"
                            onClick={() => applyPreset(preset)}
                            className={clsx(
                                "h-9 rounded-lg border px-3 text-sm transition",
                                activePreset === preset
                                    ? "border-rose-500/45 bg-rose-500/10 dark:border-rose-400/40 dark:bg-rose-500/15"
                                    : "border-black/10 hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10"
                            )}
                        >
                            {presetLabel(preset)}
                        </button>
                    ))}
                </div>
                <span className="mx-1 hidden h-6 w-px bg-black/10 sm:block dark:bg-white/10" aria-hidden />
                <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-end sm:gap-3">
                    <label className="flex min-w-0 flex-col gap-1 text-xs text-zinc-500 sm:flex-row sm:items-center sm:gap-2 dark:text-zinc-400">
                        <span className="whitespace-nowrap">{a.rangeFrom}</span>
                        <div className="min-w-0 sm:w-[10rem]">
                            <DatePicker
                                value={fromDate}
                                onChange={onFromChange}
                                placeholder={a.rangeFrom}
                                max={toDate || undefined}
                            />
                        </div>
                    </label>
                    <label className="flex min-w-0 flex-col gap-1 text-xs text-zinc-500 sm:flex-row sm:items-center sm:gap-2 dark:text-zinc-400">
                        <span className="whitespace-nowrap">{a.rangeTo}</span>
                        <div className="min-w-0 sm:w-[10rem]">
                            <DatePicker
                                value={toDate}
                                onChange={onToChange}
                                placeholder={a.rangeTo}
                                min={fromDate || undefined}
                            />
                        </div>
                    </label>
                </div>
            </div>

            <div className="space-y-3">
                {loading ? (
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">{t.common.loading}</p>
                ) : loadError ? (
                    <p className="text-sm text-rose-600">{loadError}</p>
                ) : orders.length === 0 ? (
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">{t.profile.ordersEmpty}</p>
                ) : filteredOrders.length === 0 ? (
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">{t.profile.ordersEmpty}</p>
                ) : (
                    <>
                        <div
                            className={clsx(
                                "mb-1 hidden rounded-lg px-3 py-2 text-[11px] font-semibold text-zinc-500 dark:text-zinc-500",
                                ORDERS_GRID_CLASS
                            )}
                        >
                            <span>#</span>
                            <span>{t.profile.ordersColTime}</span>
                            <span>{t.profile.ordersColPlace}</span>
                            <span>{t.profile.ordersColPayType}</span>
                            <span>{t.profile.ordersColPayStatus}</span>
                            <span>{t.profile.ordersFulfillment}</span>
                            <span className="text-right">{t.profile.ordersTotal}</span>
                            <span className="sr-only">{t.common.viewFullscreen}</span>
                        </div>

                        <div className="max-h-[calc(100dvh-var(--app-header-height)-12rem)] space-y-3 overflow-y-auto overscroll-y-contain pe-1">
                            {filteredOrders.map(order => {
                                const placed = pickOrderDisplayDate(order)
                                const totalCents = order.totals?.totalCents ?? 0
                                const open = Boolean(openById[order.id])
                                const dateStr = placed ? dateFmt.format(placed) : "—"
                                const city = cityLabel(order.cityId)
                                const method = shopPaymentMethodLabel(
                                    order.paymentMethod,
                                    t.profile,
                                    order.fulfillmentChannel
                                )
                                const paySt = shopPaymentStatusLabel(order.paymentStatus, t.profile)
                                const fulfill = shopFulfillmentLabel(order.fulfillmentStatus, t.profile)
                                const totalStr = formatCzkFromCents(totalCents)

                                return (
                                    <article
                                        key={order.id}
                                        className="glass rounded-2xl border border-black/8 dark:border-white/10"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => toggleOpen(order.id)}
                                            className={clsx(
                                                "w-full rounded-2xl p-3 text-left text-sm outline-none transition hover:bg-black/[0.03] dark:hover:bg-white/[0.04] sm:p-3.5",
                                                "flex flex-col gap-3",
                                                ORDERS_GRID_CLASS
                                            )}
                                            aria-expanded={open}
                                        >
                                            <div className="flex items-center justify-between gap-2 lg:hidden">
                                                <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                                                    #{shortOrderId(order.id)}
                                                </span>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                                                        {totalStr}
                                                    </span>
                                                    <ChevronDown
                                                        className={clsx(
                                                            "h-5 w-5 shrink-0 text-zinc-500 transition-transform duration-200 dark:text-zinc-400",
                                                            open && "rotate-180"
                                                        )}
                                                        aria-hidden
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs lg:hidden">
                                                <div>
                                                    <span className="block text-zinc-500 dark:text-zinc-500">
                                                        {t.profile.ordersColTime}
                                                    </span>
                                                    <span className="font-medium text-zinc-800 dark:text-zinc-200">
                                                        {dateStr}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="block text-zinc-500 dark:text-zinc-500">
                                                        {t.profile.ordersColPlace}
                                                    </span>
                                                    <span className="font-medium text-zinc-800 dark:text-zinc-200">
                                                        {city}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="block text-zinc-500 dark:text-zinc-500">
                                                        {t.profile.ordersColPayType}
                                                    </span>
                                                    <span className="font-medium text-zinc-800 dark:text-zinc-200">
                                                        {method}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="block text-zinc-500 dark:text-zinc-500">
                                                        {t.profile.ordersColPayStatus}
                                                    </span>
                                                    <span className="font-medium text-zinc-800 dark:text-zinc-200">
                                                        {paySt}
                                                    </span>
                                                </div>
                                                <div className="col-span-2">
                                                    <span className="block text-zinc-500 dark:text-zinc-500">
                                                        {t.profile.ordersFulfillment}
                                                    </span>
                                                    <span className="font-medium text-zinc-800 dark:text-zinc-200">
                                                        {fulfill}
                                                    </span>
                                                </div>
                                                {order.assignedCourierLogin ? (
                                                    <div className="col-span-2">
                                                        <span className="block text-zinc-500 dark:text-zinc-500">
                                                            {t.profile.ordersCourier}
                                                        </span>
                                                        <span className="font-medium text-zinc-800 dark:text-zinc-200">
                                                            {order.assignedCourierLogin}
                                                        </span>
                                                    </div>
                                                ) : null}
                                            </div>

                                            <span className="hidden min-w-0 max-w-[7rem] overflow-hidden text-ellipsis whitespace-nowrap font-mono text-xs text-zinc-500 dark:text-zinc-400 lg:block">
                                                #{shortOrderId(order.id)}
                                            </span>
                                            <span className="hidden min-w-0 whitespace-nowrap tabular-nums text-zinc-800 dark:text-zinc-200 lg:block">
                                                {dateStr}
                                            </span>
                                            <span className="hidden min-w-0 truncate text-zinc-800 dark:text-zinc-200 lg:block">
                                                {city}
                                            </span>
                                            <span className="hidden min-w-0 truncate text-zinc-800 dark:text-zinc-200 lg:block">
                                                {method}
                                            </span>
                                            <span className="hidden min-w-0 truncate text-zinc-800 dark:text-zinc-200 lg:block">
                                                {paySt}
                                            </span>
                                            <span className="hidden min-w-0 truncate text-zinc-800 dark:text-zinc-200 lg:block">
                                                {fulfill}
                                            </span>
                                            <span className="hidden text-right font-semibold tabular-nums text-zinc-900 dark:text-zinc-100 lg:block">
                                                {totalStr}
                                            </span>
                                            <span className="hidden justify-self-end lg:block">
                                                <ChevronDown
                                                    className={clsx(
                                                        "h-5 w-5 text-zinc-500 transition-transform duration-200 dark:text-zinc-400",
                                                        open && "rotate-180"
                                                    )}
                                                    aria-hidden
                                                />
                                            </span>
                                        </button>

                                        {open ? (
                                            <div className="border-t border-black/10 px-3 pb-4 pt-1 dark:border-white/10 sm:px-4">
                                                <ShopOrderFulfillmentCard
                                                    className="mb-3"
                                                    channel={order.fulfillmentChannel}
                                                    desiredReadyAt={order.desiredReadyAt}
                                                    cityId={order.cityId}
                                                    locale={localeToBcp47Tag(locale)}
                                                    labels={{
                                                        sectionTitle: t.profile.ordersFulfillmentSection,
                                                        pickup: t.profile.ordersChannelPickup,
                                                        delivery: t.profile.ordersChannelDelivery,
                                                        asap: t.profile.ordersAsap,
                                                        readyAt: t.profile.ordersReadyAt,
                                                    }}
                                                />
                                                {order.deliveryAddress ? (
                                                    <ShopOrderDeliveryCard
                                                        className="mb-3"
                                                        address={{
                                                            line1: order.deliveryAddress.line1 ?? "",
                                                            line2: order.deliveryAddress.line2 ?? "",
                                                            city: order.deliveryAddress.city ?? "",
                                                            postalCode: order.deliveryAddress.postalCode ?? "",
                                                            country: order.deliveryAddress.country ?? "",
                                                            note: order.deliveryAddress.note ?? "",
                                                        }}
                                                        sectionTitle={
                                                            order.fulfillmentChannel === "PICKUP"
                                                                ? t.profile.ordersPickupLocation
                                                                : t.shop.cartDeliveryTitle
                                                        }
                                                        courierNoteLabel={t.profile.ordersCourierNote}
                                                    />
                                                ) : null}
                                                <ShopOrderPaymentDuePanel
                                                    order={order}
                                                    variant="venue"
                                                    className="mb-3"
                                                    labels={{
                                                        paidOnline: t.shop.orderPaidOnline,
                                                        collectAtDelivery:
                                                            order.fulfillmentChannel === "PICKUP"
                                                                ? t.shop.orderCollectAtPickup
                                                                : t.shop.orderCollectAtDelivery,
                                                        orderTotal: t.profile.ordersTotal,
                                                        surchargeBadge: t.shop.surchargeBadge,
                                                        cashTendered: t.profile.ordersCashTendered,
                                                        changeDue: t.shop.orderChangeDue,
                                                        cashTenderedInsufficient:
                                                            t.shop.cashTenderedInsufficientWarning,
                                                        surchargeCollected: t.shop.surchargeCollected,
                                                    }}
                                                />
                                                <div className="rounded-xl border border-black/10 bg-white/40 p-3 text-sm dark:border-white/10 dark:bg-black/20">
                                                    <p className="mb-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                                                        {t.profile.ordersItems}
                                                    </p>
                                                    <ShopOrderLinesList
                                                        lines={order.items}
                                                        dueBadgesActive={orderItemDueBadgesActive(order)}
                                                        locale={locale}
                                                        useLocalizedNames
                                                        labels={{
                                                            itemDueAtDelivery: t.shop.itemDueAtDelivery,
                                                            itemsAddedAfterPaymentDue:
                                                                t.shop.itemsAddedAfterPaymentDue,
                                                        }}
                                                    />
                                                    <ShopOrderTotalsBreakdown
                                                        totals={order.totals}
                                                        deliveryFeeLabel={t.shop.cartDeliveryFee}
                                                        promoLabel={t.shop.cartPromoLabel}
                                                        totalLabel={t.profile.ordersTotal}
                                                        collectDueCents={
                                                            orderHasCardSurchargeDue(order)
                                                                ? orderCardSurchargeDueCents(order)
                                                                : undefined
                                                        }
                                                        collectDueLabel={
                                                            order.fulfillmentChannel === "PICKUP"
                                                                ? t.shop.orderCollectAtPickup
                                                                : t.shop.orderCollectAtDelivery
                                                        }
                                                    />
                                                </div>
                                            </div>
                                        ) : null}
                                    </article>
                                )
                            })}
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}
