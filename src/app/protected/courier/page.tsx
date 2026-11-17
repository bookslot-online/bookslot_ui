"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import clsx from "clsx"
import { fetchJSON } from "@/lib/api"
import { getBearerToken } from "@/lib/auth/authSession"
import { decodeJwtRoles, hasAnyRole } from "@/lib/auth/jwtRoles"
import { OrderCancelDialog } from "@/components/sushiboss/OrderCancelDialog"
import { InfoTooltip } from "@/components/sushiboss/InfoTooltip"
import { getLocale } from "@/lib/i18n"
import { formatCzkFromCents } from "@/lib/sushiboss/shopApi"
import { shopPaymentMethodLabel, shopPaymentStatusLabel } from "@/lib/sushiboss/shopOrderLabels"
import { isCollectOnDeliveryPayment } from "@/lib/sushiboss/shopPaymentMethods"
import type { ShopOrderCancellationReasonType } from "@/lib/sushiboss/shopOrderCancellation"
import { cancelVenueOrder, patchCourierOrder } from "@/lib/sushiboss/shopVenueOrderActions"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { getShopLanguageOption } from "@/lib/i18n/headerLocales"
import { Phone } from "lucide-react"
import { ShopOrderTotalsBreakdown } from "@/components/sushiboss/ShopOrderTotalsBreakdown"
import { ShopOrderPaymentDuePanel } from "@/components/sushiboss/ShopOrderPaymentDuePanel"
import { ShopOrderDeliveryCard } from "@/components/sushiboss/ShopOrderDeliveryCard"
import { ShopDueAtDeliveryBadge } from "@/components/sushiboss/ShopDueAtDeliveryBadge"
import { ShopOrderLinesList } from "@/components/sushiboss/ShopOrderLinesList"
import type { ShopOrderTotalsApi } from "@/lib/sushiboss/shopOrderTotals"
import {
    orderCardSurchargeDueCents,
    orderCashCreditDueCents,
    orderHasCardSurchargeDue,
    orderItemDueBadgesActive,
} from "@/lib/sushiboss/shopOrderPaymentDue"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"
const COURIER_SORT_STORAGE = "sushiboss_courier_sort"

type CourierSortKey = "created" | "handed"

function orderTime(raw: unknown): number | null {
    const d = parseOrderDate(raw)
    return d ? d.getTime() : null
}

function compareNullableAsc(a: number | null, b: number | null): number {
    if (a != null && b != null && a !== b) return a - b
    if (a != null && b == null) return -1
    if (a == null && b != null) return 1
    return 0
}

function sortCourierOrders(list: ShopOrder[], sortBy: CourierSortKey): ShopOrder[] {
    return [...list].sort((a, b) => {
        if (sortBy === "handed") {
            const primary = compareNullableAsc(
                orderTime(a.enteredOutForDeliveryAt),
                orderTime(b.enteredOutForDeliveryAt)
            )
            if (primary !== 0) return primary
            return (orderTime(a.createdAt) ?? 0) - (orderTime(b.createdAt) ?? 0)
        }
        const primary = (orderTime(a.createdAt) ?? 0) - (orderTime(b.createdAt) ?? 0)
        if (primary !== 0) return primary
        return compareNullableAsc(orderTime(a.enteredOutForDeliveryAt), orderTime(b.enteredOutForDeliveryAt))
    })
}

type ShopOrderLineApi = {
    productId: string
    quantity: number
    unitPriceCents: number
    nameSnapshot: string
    names?: Record<string, string>
    addedAfterPayment?: boolean
    selectedOptions?: {
        groupId?: string
        optionId?: string
        optionNameSnapshot?: string
        quantity?: number
        priceDeltaCents?: number
        addedAfterPayment?: boolean
        names?: Record<string, string>
    }[]
}


type ShopOrderDeliveryApi = {
    line1?: string | null
    line2?: string | null
    city?: string | null
    postalCode?: string | null
    country?: string | null
    note?: string | null
}

type ShopOrder = {
    id: string
    createdAt?: unknown
    updatedAt?: unknown
    enteredOutForDeliveryAt?: unknown
    customerUserLogin?: string | null
    customerFirstName?: string | null
    customerLastName?: string | null
    customerPhone?: string | null
    customerLocale?: string | null
    partySize?: number | null
    fulfillmentStatus: string
    paymentStatus: string
    paymentMethod?: string
    paidAmountCents?: number
    surchargeDueAtDelivery?: boolean
    surchargeCollectedAt?: string | null
    cashTenderedCents?: number | null
    cashRefundedToCustomerCents?: number | null
    cashCreditDueCents?: number | null
    changeDueCents?: number | null
    items: ShopOrderLineApi[]
    totals: ShopOrderTotalsApi | null
    assignedCourierLogin?: string | null
    deliveryAddress?: ShopOrderDeliveryApi | null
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

function shortOrderId(id: string): string {
    const compact = id.replace(/-/g, "")
    return compact.length <= 8 ? compact : compact.slice(-8)
}

function buildAddressQuery(d: ShopOrderDeliveryApi | null | undefined): string {
    if (!d) return ""
    return [d.line1, d.line2, d.city, d.postalCode, d.country].filter(Boolean).join(", ").trim()
}

function buildMapLinks(d: ShopOrderDeliveryApi | null | undefined): {
    google: string | null
    apple: string | null
    waze: string | null
} {
    const query = buildAddressQuery(d)
    if (!query) return { google: null, apple: null, waze: null }
    const q = encodeURIComponent(query)
    return {
        google: `https://www.google.com/maps/search/?api=1&query=${q}`,
        apple: `https://maps.apple.com/?q=${q}`,
        waze: `https://waze.com/ul?q=${q}&navigate=yes`,
    }
}

function CourierConfirmDeliveryButton({
    className,
    disabled,
    hint,
    label,
    onConfirm,
}: {
    className?: string
    disabled: boolean
    hint?: string
    label: string
    onConfirm: () => void
}) {
    const showHint = disabled && Boolean(hint)
    const button = (
        <button
            type="button"
            className={clsx(
                "w-full whitespace-nowrap rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2 py-2 text-xs font-medium text-emerald-700 transition hover:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/20 sm:px-5 sm:text-sm",
                disabled && "pointer-events-none opacity-45 saturate-50"
            )}
            disabled={disabled}
            onClick={onConfirm}
        >
            {label}
        </button>
    )

    if (showHint && hint) {
        return (
            <InfoTooltip inline text={hint} className={clsx("min-w-0 max-w-full", className)}>
                {button}
            </InfoTooltip>
        )
    }

    return <span className={clsx("inline-flex min-w-0 max-w-full", className)}>{button}</span>
}

export default function CourierOrdersPage() {
    const t = useTranslation()
    const locale = typeof window !== "undefined" ? getLocale() : "uk"
    const [orders, setOrders] = useState<ShopOrder[]>([])
    const [activeOrderId, setActiveOrderId] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)
    const [refreshTick, setRefreshTick] = useState(0)
    const [confirmingById, setConfirmingById] = useState<Record<string, boolean>>({})
    const [cashCreditSavingById, setCashCreditSavingById] = useState<Record<string, boolean>>({})
    const [paymentCollectedById, setPaymentCollectedById] = useState<Record<string, boolean>>({})
    const [surchargeCollectedById, setSurchargeCollectedById] = useState<Record<string, boolean>>({})
    const [changeGivenById, setChangeGivenById] = useState<Record<string, boolean>>({})
    const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
    const [cancellingById, setCancellingById] = useState<Record<string, boolean>>({})
    const [isAdminLike, setIsAdminLike] = useState(false)
    const [sortBy, setSortBy] = useState<CourierSortKey>(() => {
        if (typeof window === "undefined") return "handed"
        const stored = localStorage.getItem(COURIER_SORT_STORAGE)
        return stored === "created" || stored === "handed" ? stored : "handed"
    })

    const applySort = useCallback((key: CourierSortKey) => {
        setSortBy(key)
        if (typeof window !== "undefined") {
            localStorage.setItem(COURIER_SORT_STORAGE, key)
        }
    }, [])

    const loadOrders = useCallback(async () => {
        try {
            setLoading(true)
            setError(null)
            const data = await fetchJSON<ShopOrder[]>(`${API_BASE}/api/v1/shop/courier/orders`)
            setOrders(Array.isArray(data) ? data : [])
        } catch (e) {
            setError(e instanceof Error ? e.message : t.profile.courierLoadFailed)
            setOrders([])
        } finally {
            setLoading(false)
        }
    }, [t.profile.courierLoadFailed])

    useEffect(() => {
        void loadOrders()
    }, [loadOrders, refreshTick])

    useEffect(() => {
        const syncRoles = () => {
            const roles = decodeJwtRoles(getBearerToken())
            setIsAdminLike(hasAnyRole(roles, ["ADMIN", "SUPERADMIN"]))
        }
        syncRoles()
        window.addEventListener("auth:changed", syncRoles)
        return () => window.removeEventListener("auth:changed", syncRoles)
    }, [])

    useEffect(() => {
        const int = window.setInterval(() => setRefreshTick(v => v + 1), 20000)
        return () => window.clearInterval(int)
    }, [])

    const sortedOrders = useMemo(() => sortCourierOrders(orders, sortBy), [orders, sortBy])

    useEffect(() => {
        if (!sortedOrders.length) {
            setActiveOrderId(null)
            return
        }
        if (!activeOrderId || !sortedOrders.some(o => o.id === activeOrderId)) {
            setActiveOrderId(sortedOrders[0].id)
        }
    }, [sortedOrders, activeOrderId])

    const dateFmt = useMemo(
        () =>
            new Intl.DateTimeFormat("uk-UA", {
                dateStyle: "short",
                timeStyle: "short",
            }),
        []
    )

    const activeOrder = useMemo(
        () => sortedOrders.find(o => o.id === activeOrderId) ?? null,
        [sortedOrders, activeOrderId]
    )

    const orderNeedsSurchargeConfirm = useCallback(
        (order: ShopOrder) => orderHasCardSurchargeDue(order),
        []
    )

    const orderNeedsPaymentConfirm = useCallback(
        (order: ShopOrder) => isCollectOnDeliveryPayment(order.paymentMethod) && order.paymentStatus === "UNPAID",
        []
    )

    const orderNeedsChangeConfirm = useCallback(
        (order: ShopOrder) =>
            order.paymentMethod === "CASH_ON_DELIVERY" &&
            order.paymentStatus === "UNPAID" &&
            (order.changeDueCents ?? 0) > 0,
        []
    )

    const canConfirmDelivery = useCallback(
        (order: ShopOrder) => {
            if (orderNeedsPaymentConfirm(order) && !paymentCollectedById[order.id]) return false
            if (orderNeedsSurchargeConfirm(order) && !surchargeCollectedById[order.id]) return false
            if (orderNeedsChangeConfirm(order) && !changeGivenById[order.id]) return false
            if (orderCashCreditDueCents(order) > 0) return false
            return true
        },
        [
            paymentCollectedById,
            surchargeCollectedById,
            changeGivenById,
            orderNeedsPaymentConfirm,
            orderNeedsSurchargeConfirm,
            orderNeedsChangeConfirm,
        ]
    )

    const cancelOrderAsAdmin = useCallback(
        async (
            order: ShopOrder,
            reasonType: ShopOrderCancellationReasonType,
            description: string,
            customerAtFault: boolean
        ) => {
            try {
                setCancellingById(prev => ({ ...prev, [order.id]: true }))
                await cancelVenueOrder(order.id, reasonType, description, customerAtFault)
                setCancelDialogOpen(false)
                setRefreshTick(v => v + 1)
            } catch (e) {
                setError(e instanceof Error ? e.message : t.venue.updateFailed)
            } finally {
                setCancellingById(prev => ({ ...prev, [order.id]: false }))
            }
        },
        [t.venue.updateFailed]
    )

    const saveCashCreditReturned = useCallback(
        async (orderId: string, cashCreditReturned: boolean) => {
            try {
                setCashCreditSavingById(prev => ({ ...prev, [orderId]: true }))
                await patchCourierOrder(orderId, { cashCreditReturned })
                setRefreshTick(v => v + 1)
            } catch (e) {
                setError(e instanceof Error ? e.message : t.profile.courierUpdateFailed)
            } finally {
                setCashCreditSavingById(prev => ({ ...prev, [orderId]: false }))
            }
        },
        [t.profile.courierUpdateFailed]
    )

    const confirmDelivered = useCallback(
        async (order: ShopOrder) => {
            try {
                setConfirmingById(prev => ({ ...prev, [order.id]: true }))
                if (!canConfirmDelivery(order)) {
                    if (orderNeedsChangeConfirm(order) && !changeGivenById[order.id]) {
                        setError(t.profile.courierChangeConfirmationRequired)
                    } else if (orderNeedsSurchargeConfirm(order) && !surchargeCollectedById[order.id]) {
                        setError(t.profile.courierPaymentConfirmationRequired)
                    } else if (orderCashCreditDueCents(order) > 0) {
                        setError(t.venue.confirmCashCreditReturnedHint)
                    } else {
                        setError(t.profile.courierPaymentConfirmationRequired)
                    }
                    return
                }
                const markPaid =
                    isCollectOnDeliveryPayment(order.paymentMethod) &&
                    order.paymentStatus === "UNPAID" &&
                    Boolean(paymentCollectedById[order.id])
                const markSurchargeCollected =
                    orderHasCardSurchargeDue(order) && Boolean(surchargeCollectedById[order.id])

                await fetchJSON(`${API_BASE}/api/v1/shop/courier/orders/${order.id}/status`, {
                    method: "PATCH",
                    body: JSON.stringify({
                        fulfillmentStatus: "DELIVERED",
                        markPaid,
                        markSurchargeCollected,
                    }),
                })
                setRefreshTick(v => v + 1)
            } catch (e) {
                setError(e instanceof Error ? e.message : t.profile.courierUpdateFailed)
            } finally {
                setConfirmingById(prev => ({ ...prev, [order.id]: false }))
            }
        },
        [
            canConfirmDelivery,
            changeGivenById,
            orderNeedsChangeConfirm,
            orderNeedsSurchargeConfirm,
            paymentCollectedById,
            surchargeCollectedById,
            t.profile.courierChangeConfirmationRequired,
            t.profile.courierPaymentConfirmationRequired,
            t.profile.courierUpdateFailed,
        ]
    )

    return (
        <div className="mx-auto w-full max-w-[1920px] space-y-4 px-3 py-6 sm:px-5 lg:px-6">
            <div className="glass no-glass-hover rounded-2xl p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                            {t.profile.courierTitle}
                        </h1>
                        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                            {t.profile.courierFlowDescription}
                        </p>
                    </div>
                    <button
                        type="button"
                        className="h-10 rounded-xl border border-black/10 px-4 text-sm transition hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10"
                        onClick={() => setRefreshTick(v => v + 1)}
                        disabled={loading}
                    >
                        {loading ? t.common.loading : t.profile.courierRefresh}
                    </button>
                </div>
            </div>

            {error ? <p className="text-sm text-rose-600">{error}</p> : null}

            <div className="grid gap-4 lg:grid-cols-[minmax(280px,420px)_minmax(0,1fr)] xl:grid-cols-[minmax(320px,460px)_minmax(0,1fr)]">
                <section className="glass no-glass-hover rounded-2xl p-4">
                    <div className="space-y-4 border-b border-black/10 pb-4 dark:border-white/10">
                        <h2 className="text-sm font-semibold text-zinc-600 dark:text-zinc-400">
                            {t.profile.courierActiveDeliveries} ({sortedOrders.length})
                        </h2>
                        <div className="flex flex-wrap items-center gap-3 sm:gap-3.5">
                            <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                                {t.profile.courierSortLabel}
                            </span>
                            <div
                                className="flex shrink-0 rounded-xl border border-black/10 bg-white/50 p-0.5 dark:border-white/10 dark:bg-white/5"
                                role="group"
                                aria-label={t.profile.courierSortLabel}
                            >
                                <button
                                    type="button"
                                    onClick={() => applySort("created")}
                                    className={clsx(
                                        "whitespace-nowrap rounded-[10px] px-2.5 py-1.5 text-xs font-medium transition",
                                        sortBy === "created"
                                            ? "bg-sushiboss-brown text-white shadow-sm"
                                            : "text-zinc-600 hover:bg-black/5 dark:text-zinc-400 dark:hover:bg-white/10"
                                    )}
                                >
                                    {t.profile.courierSortByCreated}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => applySort("handed")}
                                    className={clsx(
                                        "whitespace-nowrap rounded-[10px] px-2.5 py-1.5 text-xs font-medium transition",
                                        sortBy === "handed"
                                            ? "bg-sushiboss-brown text-white shadow-sm"
                                            : "text-zinc-600 hover:bg-black/5 dark:text-zinc-400 dark:hover:bg-white/10"
                                    )}
                                >
                                    {t.profile.courierSortByHanded}
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-2 pt-4">
                        {!loading && sortedOrders.length === 0 ? (
                            <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                {t.profile.courierNoActiveDeliveries}
                            </p>
                        ) : (
                            sortedOrders.map((o, idx) => {
                                const createdWhen = parseOrderDate(o.createdAt)
                                const handedWhen = parseOrderDate(o.enteredOutForDeliveryAt)
                                const isActive = activeOrderId === o.id
                                return (
                                    <button
                                        key={o.id}
                                        type="button"
                                        onClick={() => setActiveOrderId(o.id)}
                                        className={clsx(
                                            "w-full rounded-xl border p-3 text-left transition",
                                            isActive
                                                ? "border-rose-500/45 bg-rose-500/5 dark:border-rose-400/40 dark:bg-rose-500/10"
                                                : "border-black/10 bg-white/70 hover:bg-black/[0.03] dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
                                        )}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-mono text-xs text-zinc-500">
                                                {idx + 1}. #{shortOrderId(o.id)}
                                            </span>
                                        </div>
                                        <div className="mt-1 space-y-0.5 text-xs text-zinc-500">
                                            <p>
                                                {t.profile.courierDateCreated}:{" "}
                                                {createdWhen ? dateFmt.format(createdWhen) : "—"}
                                            </p>
                                            <p>
                                                {t.profile.courierDateHandedToDelivery}:{" "}
                                                {handedWhen ? dateFmt.format(handedWhen) : "—"}
                                            </p>
                                        </div>
                                        <div className="mt-1 text-sm font-medium normal-case text-zinc-800 dark:text-zinc-200">
                                            {shopPaymentMethodLabel(o.paymentMethod, t.profile)} ·{" "}
                                            {shopPaymentStatusLabel(o.paymentStatus, t.profile)}
                                        </div>
                                        {o.surchargeDueAtDelivery ? (
                                            <ShopDueAtDeliveryBadge
                                                label={t.shop.surchargeBadge}
                                                className="mt-1"
                                            />
                                        ) : null}
                                    </button>
                                )
                            })
                        )}
                    </div>
                </section>

                <section className="glass no-glass-hover rounded-2xl p-4 sm:p-6">
                    {!activeOrder ? (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">
                            {t.profile.courierSelectOrder}
                        </p>
                    ) : (
                        <div className="space-y-5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <p className="font-mono text-xs text-zinc-500">#{activeOrder.id}</p>
                                    <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                                        {t.profile.courierCurrentOrder}
                                    </h3>
                                </div>
                                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-700 dark:text-emerald-300">
                                    {t.profile.ordersFulfillmentOut}
                                </span>
                            </div>

                            <div className="grid gap-3 md:grid-cols-2 md:items-stretch">
                                <div className="flex h-full min-h-0 flex-col rounded-xl border border-black/10 bg-white/60 p-3 text-sm dark:border-white/10 dark:bg-white/5">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                                        {t.venue.customerSection}
                                    </p>
                                    <div className="mt-2 space-y-1 text-zinc-900 dark:text-zinc-100">
                                        <p>
                                            <span className="text-zinc-500">{t.common.firstName}: </span>
                                            <span className="font-medium">{activeOrder.customerFirstName?.trim() || "—"}</span>
                                        </p>
                                        <p>
                                            <span className="text-zinc-500">{t.common.lastName}: </span>
                                            <span className="font-medium">{activeOrder.customerLastName?.trim() || "—"}</span>
                                        </p>
                                        <p className="flex items-center gap-2">
                                            <span className="text-zinc-500">{t.profile.phoneNumber}: </span>
                                            <span className="font-medium">{activeOrder.customerPhone?.trim() || "—"}</span>
                                            {activeOrder.customerPhone?.trim() ? (
                                                <a
                                                    href={`tel:${activeOrder.customerPhone.trim()}`}
                                                    className="inline-flex items-center gap-1 rounded-md border border-rose-500/40 px-2 py-0.5 text-xs text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400"
                                                >
                                                    <Phone size={12} />
                                                    {t.venue.quickCall}
                                                </a>
                                            ) : null}
                                        </p>
                                        {(() => {
                                            const lang = getShopLanguageOption(activeOrder.customerLocale)
                                            return lang ? (
                                                <p>
                                                    <span className="text-zinc-500">{t.venue.customerLanguageLabel}: </span>
                                                    <span className="font-medium">
                                                        <span aria-hidden>{lang.flag} </span>
                                                        {lang.label}
                                                    </span>
                                                </p>
                                            ) : null
                                        })()}
                                        {activeOrder.partySize != null && activeOrder.partySize > 0 ? (
                                            <p>
                                                <span className="text-zinc-500">{t.venue.partySizeLabel}: </span>
                                                <span className="font-medium">{activeOrder.partySize}</span>
                                            </p>
                                        ) : null}
                                    </div>
                                </div>
                                <div className="flex h-full min-h-0 flex-col rounded-xl border border-black/10 bg-white/60 p-3 text-sm dark:border-white/10 dark:bg-white/5">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                                        {t.venue.paymentSection}
                                    </p>
                                    <div className="mt-2 flex flex-wrap gap-2">
                                        <span className="rounded-full border border-black/10 bg-white/80 px-2.5 py-1 text-xs font-medium text-zinc-800 dark:border-white/15 dark:bg-white/10 dark:text-zinc-200">
                                            {shopPaymentMethodLabel(activeOrder.paymentMethod, t.profile)}
                                        </span>
                                        <span className="rounded-full border border-black/10 bg-white/80 px-2.5 py-1 text-xs font-medium text-zinc-800 dark:border-white/15 dark:bg-white/10 dark:text-zinc-200">
                                            {shopPaymentStatusLabel(activeOrder.paymentStatus, t.profile)}
                                        </span>
                                    </div>
                                    <ShopOrderPaymentDuePanel
                                        order={activeOrder}
                                        variant="courier"
                                        embedded
                                        hideFooterTotal
                                        compactCashCollect
                                        staffCashCredit
                                        cashCreditSaving={Boolean(cashCreditSavingById[activeOrder.id])}
                                        onCashCreditReturnedChange={(returned) =>
                                            saveCashCreditReturned(activeOrder.id, returned)
                                        }
                                        labels={{
                                            paidOnline: t.shop.orderPaidOnline,
                                            collectAtDelivery: t.shop.orderCollectAtDelivery,
                                            orderTotal: t.profile.ordersTotal,
                                            surchargeBadge: t.shop.surchargeBadge,
                                            cashTendered: t.venue.cashTenderedLabel,
                                            changeDue: t.shop.orderChangeDue,
                                            cashTenderedInsufficient: t.shop.cashTenderedInsufficientWarning,
                                            surchargeCollected: t.shop.surchargeCollected,
                                            cashCreditDue: t.venue.cashCreditDueLabel,
                                            cashCreditDueHint: t.venue.cashCreditDueHint,
                                            cashCreditReturnedCheckbox: t.venue.cashCreditReturnedCheckbox,
                                            cashCreditReturnedDone: t.venue.cashCreditReturnedDone,
                                        }}
                                    />
                                </div>
                            </div>

                            <div>
                                <ShopOrderDeliveryCard
                                    address={{
                                        line1: activeOrder.deliveryAddress?.line1 ?? "",
                                        line2: activeOrder.deliveryAddress?.line2 ?? "",
                                        city: activeOrder.deliveryAddress?.city ?? "",
                                        postalCode: activeOrder.deliveryAddress?.postalCode ?? "",
                                        country: activeOrder.deliveryAddress?.country ?? "",
                                        note: activeOrder.deliveryAddress?.note ?? "",
                                    }}
                                    sectionTitle={t.venue.deliveryAddressSection}
                                    courierNoteLabel={t.profile.ordersCourierNote}
                                />
                                {(() => {
                                    const links = buildMapLinks(activeOrder.deliveryAddress)
                                    if (!links.google && !links.apple && !links.waze) return null
                                    return (
                                        <div className="mt-2 flex flex-wrap gap-2">
                                            {links.google ? (
                                                <a
                                                    href={links.google}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="rounded-lg border border-black/10 px-3 py-1.5 text-xs transition hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10"
                                                >
                                                    Google Maps
                                                </a>
                                            ) : null}
                                            {links.apple ? (
                                                <a
                                                    href={links.apple}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="rounded-lg border border-black/10 px-3 py-1.5 text-xs transition hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10"
                                                >
                                                    Apple Maps
                                                </a>
                                            ) : null}
                                            {links.waze ? (
                                                <a
                                                    href={links.waze}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="rounded-lg border border-black/10 px-3 py-1.5 text-xs transition hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10"
                                                >
                                                    Waze
                                                </a>
                                            ) : null}
                                        </div>
                                    )
                                })()}
                            </div>

                            <div className="rounded-xl border border-black/10 bg-white/60 p-3 text-sm dark:border-white/10 dark:bg-white/5">
                                <div className="mb-2 flex items-center justify-between gap-2">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                                        {t.profile.ordersItems}
                                    </p>
                                </div>
                                <ShopOrderLinesList
                                    lines={activeOrder.items}
                                    dueBadgesActive={orderItemDueBadgesActive(activeOrder)}
                                    locale={locale}
                                    useLocalizedNames
                                    labels={{
                                        itemDueAtDelivery: t.shop.itemDueAtDelivery,
                                        itemsAddedAfterPaymentDue: t.shop.itemsAddedAfterPaymentDue,
                                    }}
                                />
                                <ShopOrderTotalsBreakdown
                                    totals={activeOrder.totals}
                                    deliveryFeeLabel={t.shop.cartDeliveryFee}
                                    promoLabel={t.shop.cartPromoLabel}
                                    totalLabel={t.profile.ordersTotal}
                                    collectDueCents={
                                        orderHasCardSurchargeDue(activeOrder)
                                            ? orderCardSurchargeDueCents(activeOrder)
                                            : undefined
                                    }
                                    collectDueLabel={t.shop.orderCollectAtDelivery}
                                />
                            </div>

                            {orderNeedsPaymentConfirm(activeOrder) ||
                            orderNeedsSurchargeConfirm(activeOrder) ||
                            orderNeedsChangeConfirm(activeOrder) ? (
                                <div className="space-y-2">
                                    {orderNeedsSurchargeConfirm(activeOrder) ? (
                                        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm font-medium text-rose-950 dark:text-red-100">
                                            <input
                                                type="checkbox"
                                                className="h-4 w-4 shrink-0 cursor-pointer accent-sushiboss-brown"
                                                checked={Boolean(surchargeCollectedById[activeOrder.id])}
                                                onChange={(e) => {
                                                    setError(null)
                                                    setSurchargeCollectedById(prev => ({
                                                        ...prev,
                                                        [activeOrder.id]: e.target.checked,
                                                    }))
                                                }}
                                            />
                                            {t.profile.courierSurchargeCollected.replace(
                                                "{amount}",
                                                formatCzkFromCents(orderCardSurchargeDueCents(activeOrder))
                                            )}
                                        </label>
                                    ) : null}
                                    {orderNeedsPaymentConfirm(activeOrder) ? (
                                        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-black/10 bg-white/60 px-3 py-2 text-sm dark:border-white/10 dark:bg-white/5">
                                            <input
                                                type="checkbox"
                                                className="h-4 w-4 shrink-0 cursor-pointer accent-sushiboss-brown"
                                                checked={Boolean(paymentCollectedById[activeOrder.id])}
                                                onChange={(e) => {
                                                    setError(null)
                                                    setPaymentCollectedById(prev => ({
                                                        ...prev,
                                                        [activeOrder.id]: e.target.checked,
                                                    }))
                                                }}
                                            />
                                            {activeOrder.paymentMethod === "TERMINAL_ON_DELIVERY"
                                                ? t.profile.courierTerminalCollected
                                                : t.profile.courierCashCollected}
                                        </label>
                                    ) : null}
                                    {orderNeedsChangeConfirm(activeOrder) ? (
                                        <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-black/10 bg-white/60 px-3 py-2 text-sm dark:border-white/10 dark:bg-white/5">
                                            <input
                                                type="checkbox"
                                                className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-sushiboss-brown"
                                                checked={Boolean(changeGivenById[activeOrder.id])}
                                                onChange={(e) => {
                                                    setError(null)
                                                    setChangeGivenById(prev => ({
                                                        ...prev,
                                                        [activeOrder.id]: e.target.checked,
                                                    }))
                                                }}
                                            />
                                            <span>
                                                {t.profile.courierChangeGivenToCustomerWithAmount.replace(
                                                    "{amount}",
                                                    formatCzkFromCents(activeOrder.changeDueCents ?? 0)
                                                )}
                                            </span>
                                        </label>
                                    ) : null}
                                </div>
                            ) : null}

                            <div className="flex w-full items-stretch gap-2">
                                {isAdminLike && activeOrder.fulfillmentStatus === "OUT_FOR_DELIVERY" ? (
                                    <button
                                        type="button"
                                        className="min-w-0 flex-1 whitespace-nowrap rounded-xl border border-rose-500/50 px-2 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-600 hover:text-white disabled:opacity-60 sm:px-4 sm:text-sm"
                                        disabled={Boolean(cancellingById[activeOrder.id])}
                                        onClick={() => setCancelDialogOpen(true)}
                                    >
                                        {t.venue.cancelOrder}
                                    </button>
                                ) : null}
                                <CourierConfirmDeliveryButton
                                    className={clsx(
                                        "min-w-0",
                                        isAdminLike && activeOrder.fulfillmentStatus === "OUT_FOR_DELIVERY"
                                            ? "flex-1"
                                            : "ml-auto"
                                    )}
                                    disabled={
                                        Boolean(confirmingById[activeOrder.id]) ||
                                        !canConfirmDelivery(activeOrder)
                                    }
                                    hint={
                                        !canConfirmDelivery(activeOrder)
                                            ? orderNeedsSurchargeConfirm(activeOrder) &&
                                              !surchargeCollectedById[activeOrder.id]
                                                ? t.profile.courierConfirmDeliveryDisabledHint
                                                : orderNeedsPaymentConfirm(activeOrder) &&
                                                    !paymentCollectedById[activeOrder.id]
                                                  ? t.profile.courierConfirmDeliveryDisabledHint
                                                    : orderNeedsChangeConfirm(activeOrder) &&
                                                      !changeGivenById[activeOrder.id]
                                                    ? t.profile.courierConfirmDeliveryDisabledChangeHint
                                                    : orderCashCreditDueCents(activeOrder) > 0
                                                      ? t.venue.confirmCashCreditReturnedHint
                                                    : undefined
                                            : undefined
                                    }
                                    label={
                                        confirmingById[activeOrder.id]
                                            ? t.common.loading
                                            : t.profile.courierConfirmDelivery
                                    }
                                    onConfirm={() => void confirmDelivered(activeOrder)}
                                />
                            </div>
                        </div>
                    )}
                </section>
            </div>
            <OrderCancelDialog
                open={cancelDialogOpen}
                onClose={() => setCancelDialogOpen(false)}
                disabled={activeOrder ? Boolean(cancellingById[activeOrder.id]) : false}
                onConfirm={(reasonType, description, customerAtFault) => {
                    if (!activeOrder) return
                    void cancelOrderAsAdmin(activeOrder, reasonType, description, customerAtFault)
                }}
            />
        </div>
    )
}
