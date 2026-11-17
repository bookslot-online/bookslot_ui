"use client"

import { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import clsx from "clsx"
import { Phone, Pencil, Trash2 } from "lucide-react"
import { VenueCourierCombobox } from "@/components/sushiboss/VenueCourierCombobox"
import { fetchJSON } from "@/lib/api"
import { formatCzkFromCents } from "@/lib/sushiboss/shopApi"
import { boundsForPreset, localYMD } from "@/lib/sushiboss/shopAnalytics"
import {
    shopFulfillmentLabel,
    shopPaymentMethodLabel,
    shopPaymentStatusLabel,
} from "@/lib/sushiboss/shopOrderLabels"
import { LuxuryCheckbox } from "@/components/ui/LuxuryCheckbox"
import { DatePicker } from "@/components/ui/DatePicker"
import { OrderCancelDialog } from "@/components/sushiboss/OrderCancelDialog"
import { OrderRestoreDialog } from "@/components/sushiboss/OrderRestoreDialog"
import { VenueOrderCancellationCard } from "@/components/sushiboss/VenueOrderCancellationCard"
import { VenueCreateOrderDialog } from "@/components/sushiboss/VenueCreateOrderDialog"
import { VenueEditFulfillmentDialog } from "@/components/sushiboss/VenueEditFulfillmentDialog"
import { VenueAddItemsDialog } from "@/components/sushiboss/VenueAddItemsDialog"
import { VenueLineAddonsDialog } from "@/components/sushiboss/VenueLineAddonsDialog"
import { VenueShiftPanel } from "@/components/sushiboss/VenueShiftPanel"
import { getShopLanguageOption } from "@/lib/i18n/headerLocales"
import {
    addVenueShiftMember,
    endVenueShift,
    fetchActiveVenueShift,
    fetchVenueShiftStaff,
    removeVenueShiftMember,
    replaceVenueShiftMember,
    startVenueShift,
} from "@/lib/sushiboss/shopVenueShift"
import type { VenueShift, VenueShiftStaff } from "@/lib/sushiboss/shopVenueShift"
import { InfoTooltip } from "@/components/sushiboss/InfoTooltip"
import type { ShopOrderCancellationReasonType } from "@/lib/sushiboss/shopOrderCancellation"
import type { RestorableFulfillmentStatus } from "@/lib/sushiboss/shopOrderWorkflow"
import { cancelVenueOrder, removeVenueOrderLine, restoreCancelledVenueOrder } from "@/lib/sushiboss/shopVenueOrderActions"
import { isVenueOrderLineRemovable } from "@/lib/sushiboss/venueOrderLineRemovable"
import { formatFulfillmentInstant } from "@/lib/sushiboss/shopFulfillmentSchedule"
import {
    orderCardSurchargeDueCents,
    orderCashCreditDueCents,
    orderHasCardSurchargeDue,
    orderItemDueBadgesActive,
} from "@/lib/sushiboss/shopOrderPaymentDue"
import { formatCountWord, getLocale, localeToBcp47Tag } from "@/lib/i18n"
import { I18nContext, useTranslation } from "@/lib/i18n/useTranslation"
import type { Locale, VenueTranslations } from "@/lib/i18n/types"
import { ShopOrderTotalsBreakdown } from "@/components/sushiboss/ShopOrderTotalsBreakdown"
import { ShopOrderPaymentDuePanel } from "@/components/sushiboss/ShopOrderPaymentDuePanel"
import { ShopOrderDeliveryCard } from "@/components/sushiboss/ShopOrderDeliveryCard"
import { ShopOrderFulfillmentCard } from "@/components/sushiboss/ShopOrderFulfillmentCard"
import { ShopOrderLinesList } from "@/components/sushiboss/ShopOrderLinesList"
import type { ShopOrderTotalsApi } from "@/lib/sushiboss/shopOrderTotals"
import { useClientMounted } from "@/lib/useClientMounted"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

type ShopOrderLineApi = {
    productId: string
    quantity: number
    unitPriceCents: number
    baseUnitPriceCents?: number
    selectedOptionsUnitDeltaCents?: number
    nameSnapshot: string
    names?: Record<string, string>
    packedByVenue?: boolean
    addedAfterPayment?: boolean
    addedAt?: unknown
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
    latitude?: number | null
    longitude?: number | null
    placeId?: string | null
}

type ShopOrder = {
    id: string
    createdAt?: unknown
    cityId: string
    branchId?: string | null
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
    customerUserLogin?: string | null
    customerFirstName?: string | null
    customerLastName?: string | null
    customerPhone?: string | null
    customerLocale?: string | null
    deliveryAddress?: ShopOrderDeliveryApi | null
    items: ShopOrderLineApi[]
    totals: ShopOrderTotalsApi | null
    assignedCourierLogin?: string | null
    fulfillmentChannel?: string | null
    desiredReadyAt?: string | null
    cancellationReasonType?: ShopOrderCancellationReasonType | null
    cancellationReasonDescription?: string | null
    cancelledAt?: unknown
    cancelledByLogin?: string | null
    fulfillmentStatusBeforeCancellation?: string | null
    partySize?: number | null
    /** True when a venue staff member created this order via Quick Order (already confirmed by phone). */
    phoneConfirmedByStaff?: boolean
    /** True when staff marked the cancellation as the customer's fault. */
    customerAtFault?: boolean
}

type VenuePatchPayload = {
    fulfillmentStatus?: "PREPARING" | "READY_FOR_PICKUP" | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED"
    cancellationReasonType?: ShopOrderCancellationReasonType
    cancellationReasonDescription?: string
    assignedCourierLogin?: string | null
    linePackedIndex?: number
    linePackedProductId?: string
    linePacked?: boolean
    cashTenderedCents?: number
    cashCreditReturned?: boolean
}

type VenueCourier = {
    login: string
    firstName: string
    lastName: string
    phone?: string | null
}

function venueCourierLabel(c: VenueCourier): string {
    return `${c.lastName} ${c.firstName} · ${c.login}`
}

type VenueTab = "ALL" | "NEW" | "IN_PROGRESS" | "DELIVERY" | "DONE" | "CANCELLED"
type VenueDatePreset = "24H" | "7D" | "30D"
type VenueDateFilter = VenueDatePreset | "CUSTOM"

const DATE_FILTER_MS: Record<VenueDatePreset, number> = {
    "24H": 24 * 60 * 60 * 1000,
    "7D": 7 * 24 * 60 * 60 * 1000,
    "30D": 30 * 24 * 60 * 60 * 1000,
}

function venuePresetBounds(preset: VenueDatePreset): { from: string; to: string } {
    if (preset === "24H") return boundsForPreset("today")
    if (preset === "7D") return boundsForPreset("7d")
    return boundsForPreset("30d")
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
        const trimmed = raw.trim()
        if (!trimmed || trimmed === "0") return null
        const d = new Date(trimmed)
        return Number.isNaN(d.getTime()) ? null : d
    }
    if (Array.isArray(raw) && raw.length >= 3) {
        const y = Number(raw[0])
        const m = Number(raw[1])
        const day = Number(raw[2])
        const h = Number(raw[3] || 0)
        const min = Number(raw[4] || 0)
        const s = Number(raw[5] || 0)
        const d = new Date(y, m - 1, day, h, min, s)
        return Number.isNaN(d.getTime()) ? null : d
    }
    return null
}

function isOrderWithinDateFilter(
    order: ShopOrder,
    filter: VenueDateFilter,
    nowMs: number,
    fromDate: string,
    toDate: string
): boolean {
    const created = parseOrderDate(order.createdAt)
    if (!created) return false
    if (filter === "CUSTOM") {
        const ymd = localYMD(created)
        return ymd >= fromDate && ymd <= toDate
    }
    return nowMs - created.getTime() <= DATE_FILTER_MS[filter]
}

function shortOrderId(id: string): string {
    const compact = id.replace(/-/g, "")
    return compact.length <= 8 ? compact : compact.slice(-8)
}

function interp(template: string, vars: Record<string, string | number>): string {
    return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ""))
}

function venueDesktopMinScrollPx(): number {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
    return (14 / 3) * 6 * rem + (11 / 3) * 0.5 * rem
}

/** Lock the left order list panel to the detail panel height on desktop; list scrolls inside. */
function useVenueListPanelHeightSync(
    detailRef: React.RefObject<HTMLElement | null>,
    listPanelRef: React.RefObject<HTMLElement | null>,
    chromeRef: React.RefObject<HTMLElement | null>,
    syncKey: string | null,
) {
    useLayoutEffect(() => {
        const detail = detailRef.current
        const listPanel = listPanelRef.current
        const chrome = chromeRef.current
        if (!detail || !listPanel || !chrome) return

        const mq = window.matchMedia("(min-width: 1024px)")

        const clearSizing = () => {
            listPanel.style.height = ""
            listPanel.style.minHeight = ""
            listPanel.style.maxHeight = ""
        }

        const sync = () => {
            if (!mq.matches) {
                clearSizing()
                return
            }

            const detailHeight = Math.ceil(detail.getBoundingClientRect().height)
            const listStyle = getComputedStyle(listPanel)
            const padY =
                parseFloat(listStyle.paddingTop) + parseFloat(listStyle.paddingBottom)
            const chromeHeight = Math.ceil(chrome.getBoundingClientRect().height)
            const scrollMarginTop = 12 // mt-3 on scroll container
            const minScrollPx = venueDesktopMinScrollPx()
            const minPanelHeight = padY + chromeHeight + scrollMarginTop + minScrollPx
            const panelHeight = Math.max(detailHeight, minPanelHeight)

            listPanel.style.height = `${panelHeight}px`
            listPanel.style.minHeight = `${panelHeight}px`
            listPanel.style.maxHeight = `${panelHeight}px`
        }

        const scheduleSync = () => requestAnimationFrame(sync)

        scheduleSync()
        const ro = new ResizeObserver(scheduleSync)
        ro.observe(detail)
        ro.observe(chrome)
        mq.addEventListener("change", scheduleSync)
        window.addEventListener("resize", scheduleSync)

        return () => {
            ro.disconnect()
            mq.removeEventListener("change", scheduleSync)
            window.removeEventListener("resize", scheduleSync)
            clearSizing()
        }
    }, [chromeRef, detailRef, listPanelRef, syncKey])
}

function formatVenueWait(ms: number, v: VenueTranslations): string {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000))
    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60
    if (hours > 0) {
        return interp(v.waitHoursMinutes, { hours, minutes })
    }
    return interp(v.waitMinutesSeconds, {
        minutes,
        seconds: seconds.toString().padStart(2, "0"),
    })
}

function playNewOrderPing() {
    if (typeof window === "undefined") return
    const Ctx = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctx) return
    try {
        const ctx = new Ctx()
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = "sine"
        osc.frequency.value = 880
        gain.gain.value = 0.0001
        osc.connect(gain)
        gain.connect(ctx.destination)
        const now = ctx.currentTime
        gain.gain.exponentialRampToValueAtTime(0.06, now + 0.02)
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22)
        osc.start(now)
        osc.stop(now + 0.24)
        window.setTimeout(() => void ctx.close(), 300)
    } catch {
        // ignore audio failures (e.g. autoplay restrictions)
    }
}

export default function VenueOrdersPage() {
    const t = useTranslation()
    const { initialLocale } = useContext(I18nContext)
    const mounted = useClientMounted()
    const [appLocale, setAppLocale] = useState<Locale>(initialLocale ?? "en")
    const [orders, setOrders] = useState<ShopOrder[]>([])
    const [activeOrderId, setActiveOrderId] = useState<string | null>(null)
    const [courierLoginDraftById, setCourierLoginDraftById] = useState<Record<string, string>>({})
    const [venueCouriers, setVenueCouriers] = useState<VenueCourier[]>([])
    const [savingById, setSavingById] = useState<Record<string, boolean>>({})
    const [phoneConfirmedById, setPhoneConfirmedById] = useState<Record<string, boolean>>({})
    const [cashChangeConfirmedById, setCashChangeConfirmedById] = useState<Record<string, boolean>>({})
    const [pickupPaidConfirmedById, setPickupPaidConfirmedById] = useState<Record<string, boolean>>({})
    const [pickupChangeConfirmedById, setPickupChangeConfirmedById] = useState<Record<string, boolean>>({})
    const [addItemsOpen, setAddItemsOpen] = useState(false)
    const [lineAddonsFor, setLineAddonsFor] = useState<{
        lineIndex: number
        productId: string
        productName: string
    } | null>(null)
    const [removingLineKey, setRemovingLineKey] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [activeTab, setActiveTab] = useState<VenueTab>("NEW")
    const initialVenueRange = useMemo(() => venuePresetBounds("30D"), [])
    const [dateFilter, setDateFilter] = useState<VenueDateFilter>("30D")
    const [fromDate, setFromDate] = useState(initialVenueRange.from)
    const [toDate, setToDate] = useState(initialVenueRange.to)
    const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
    const [restoreDialogOpen, setRestoreDialogOpen] = useState(false)
    const [createOrderOpen, setCreateOrderOpen] = useState(false)
    const [editFulfillmentOpen, setEditFulfillmentOpen] = useState(false)
    const [fulfillmentDraft, setFulfillmentDraft] = useState<ShopOrder | null>(null)
    const [nowMs, setNowMs] = useState(0)
    const prevNewCountRef = useRef(0)
    const [activeShift, setActiveShift] = useState<VenueShift | null>(null)
    const [shiftStaff, setShiftStaff] = useState<VenueShiftStaff[]>([])
    const [shiftLoading, setShiftLoading] = useState(true)
    const [shiftPanelOpen, setShiftPanelOpen] = useState(false)
    const [endShiftConfirmOpen, setEndShiftConfirmOpen] = useState(false)

    const loadCouriers = useCallback(async () => {
        try {
            const data = await fetchJSON<VenueCourier[]>(`${API_BASE}/api/v1/shop/venue/couriers`)
            setVenueCouriers(Array.isArray(data) ? data : [])
        } catch {
            setVenueCouriers([])
        }
    }, [])

    const loadShift = useCallback(async () => {
        try {
            const [shift, staff] = await Promise.all([fetchActiveVenueShift(), fetchVenueShiftStaff()])
            setActiveShift(shift)
            setShiftStaff(Array.isArray(staff) ? staff : [])
        } catch {
            setActiveShift(null)
            setShiftStaff([])
        } finally {
            setShiftLoading(false)
        }
    }, [])

    const loadOrders = useCallback(async () => {
        try {
            setLoading(true)
            setError(null)
            const data = await fetchJSON<ShopOrder[]>(`${API_BASE}/api/v1/shop/venue/orders`)
            const safeList = Array.isArray(data) ? data : []
            const newCount = safeList.filter((o) => o.fulfillmentStatus === "NEW").length
            if (newCount > prevNewCountRef.current && prevNewCountRef.current > 0) {
                playNewOrderPing()
            }
            prevNewCountRef.current = newCount
            setOrders(safeList)
            // Pre-check the "confirmed by phone" flag for venue-created orders (persisted in DB),
            // so staff don't have to tick it again and it survives refresh.
            setPhoneConfirmedById((prev) => {
                const next = { ...prev }
                for (const o of safeList) {
                    if (o.phoneConfirmedByStaff) {
                        next[o.id] = true
                    }
                }
                return next
            })
        } catch (e) {
            setError(e instanceof Error ? e.message : t.venue.loadFailed)
            setOrders([])
        } finally {
            setLoading(false)
        }
    }, [t.venue.loadFailed])

    useEffect(() => {
        void loadOrders()
        void loadCouriers()
        void loadShift()
    }, [loadOrders, loadCouriers, loadShift])

    useEffect(() => {
        setNowMs(Date.now())
        const sync = () => setAppLocale(getLocale())
        sync()
        window.addEventListener("locale:changed", sync)
        return () => window.removeEventListener("locale:changed", sync)
    }, [])

    useEffect(() => {
        const refreshTimer = window.setInterval(() => {
            if (createOrderOpen || editFulfillmentOpen) return
            void loadOrders()
        }, 15000)
        const waitTimer = window.setInterval(() => setNowMs(Date.now()), 1000)
        const shiftTimer = window.setInterval(() => void loadShift(), 30000)
        return () => {
            window.clearInterval(refreshTimer)
            window.clearInterval(waitTimer)
            window.clearInterval(shiftTimer)
        }
    }, [createOrderOpen, editFulfillmentOpen, loadOrders, loadShift])

    const dateFmt = useMemo(
        () =>
            new Intl.DateTimeFormat(localeToBcp47Tag(appLocale), {
                dateStyle: "short",
                timeStyle: "short",
            }),
        [appLocale]
    )

    const activeOrder = useMemo(() => orders.find((o) => o.id === activeOrderId) ?? null, [orders, activeOrderId])
    const detailPanelRef = useRef<HTMLElement>(null)
    const listPanelRef = useRef<HTMLElement>(null)
    const listChromeRef = useRef<HTMLDivElement>(null)
    useVenueListPanelHeightSync(
        detailPanelRef,
        listPanelRef,
        listChromeRef,
        activeOrder?.id ?? "none",
    )

    useEffect(() => {
        if (activeOrder?.fulfillmentStatus !== "CANCELLED") {
            setRestoreDialogOpen(false)
        }
    }, [activeOrder?.id, activeOrder?.fulfillmentStatus])

    const selectedVenueCourier = useMemo((): VenueCourier | null => {
        if (!activeOrder) return null
        const login =
            courierLoginDraftById[activeOrder.id] ?? activeOrder.assignedCourierLogin ?? ""
        const trimmed = login.trim()
        if (!trimmed) return null
        return venueCouriers.find((c) => c.login === trimmed) ?? null
    }, [activeOrder, courierLoginDraftById, venueCouriers])

    const dateFilteredOrders = useMemo(() => {
        if (!mounted || nowMs === 0) return orders
        return orders.filter((o) => isOrderWithinDateFilter(o, dateFilter, nowMs, fromDate, toDate))
    }, [orders, dateFilter, nowMs, mounted, fromDate, toDate])

    const newOrders = useMemo(
        () => dateFilteredOrders.filter((o) => o.fulfillmentStatus === "NEW"),
        [dateFilteredOrders]
    )
    const preparingOrders = useMemo(
        () =>
            dateFilteredOrders.filter(
                (o) => o.fulfillmentStatus === "PREPARING" || o.fulfillmentStatus === "READY_FOR_PICKUP"
            ),
        [dateFilteredOrders]
    )
    const outOrders = useMemo(
        () => dateFilteredOrders.filter((o) => o.fulfillmentStatus === "OUT_FOR_DELIVERY"),
        [dateFilteredOrders]
    )
    const doneOrders = useMemo(
        () => dateFilteredOrders.filter((o) => o.fulfillmentStatus === "DELIVERED"),
        [dateFilteredOrders]
    )
    const cancelledOrders = useMemo(
        () => dateFilteredOrders.filter((o) => o.fulfillmentStatus === "CANCELLED"),
        [dateFilteredOrders]
    )

    const queuesTitle = useMemo(
        () =>
            `${t.venue.queuesHeading}: ${t.profile.ordersFulfillmentNew} (${newOrders.length}) · ${t.venue.queuesMiddleBucket} (${preparingOrders.length}) · ${t.profile.ordersFulfillmentOut} (${outOrders.length}) · ${t.profile.ordersFulfillmentDelivered} (${doneOrders.length})`,
        [
            t.venue.queuesHeading,
            t.venue.queuesMiddleBucket,
            t.profile.ordersFulfillmentNew,
            t.profile.ordersFulfillmentOut,
            t.profile.ordersFulfillmentDelivered,
            newOrders.length,
            preparingOrders.length,
            outOrders.length,
            doneOrders.length,
        ]
    )

    const tabDefs = useMemo(
        () =>
            [
                { id: "ALL" as const, label: t.venue.tabAll },
                { id: "NEW" as const, label: interp(t.venue.tabNew, { count: newOrders.length }) },
                {
                    id: "IN_PROGRESS" as const,
                    label: interp(t.venue.tabInProgress, { count: preparingOrders.length }),
                },
                {
                    id: "DELIVERY" as const,
                    label: interp(t.venue.tabOutForDelivery, { count: outOrders.length }),
                },
                {
                    id: "DONE" as const,
                    label: interp(t.venue.tabDone, { count: doneOrders.length }),
                },
                {
                    id: "CANCELLED" as const,
                    label: interp(t.venue.tabCancelled, { count: cancelledOrders.length }),
                },
            ] as const,
        [
            t.venue,
            newOrders.length,
            preparingOrders.length,
            outOrders.length,
            doneOrders.length,
            cancelledOrders.length,
        ]
    )

    const visibleOrders = useMemo(() => {
        if (activeTab === "NEW") return newOrders
        if (activeTab === "IN_PROGRESS") return preparingOrders
        if (activeTab === "DELIVERY") return outOrders
        if (activeTab === "DONE") return doneOrders
        if (activeTab === "CANCELLED") return cancelledOrders
        return dateFilteredOrders
    }, [activeTab, newOrders, preparingOrders, outOrders, doneOrders, cancelledOrders, dateFilteredOrders])

    const dateFilterDefs = useMemo(
        () =>
            [
                { id: "24H" as const, label: t.venue.dateFilter24Hours },
                { id: "7D" as const, label: t.venue.dateFilter7Days },
                { id: "30D" as const, label: t.venue.dateFilter30Days },
            ] as const,
        [t.venue.dateFilter24Hours, t.venue.dateFilter7Days, t.venue.dateFilter30Days]
    )

    const applyVenueDatePreset = (preset: VenueDatePreset) => {
        const bounds = venuePresetBounds(preset)
        setDateFilter(preset)
        setFromDate(bounds.from)
        setToDate(bounds.to)
    }

    const onVenueFromChange = (value: string) => {
        setFromDate(value)
        setDateFilter("CUSTOM")
    }

    const onVenueToChange = (value: string) => {
        setToDate(value)
        setDateFilter("CUSTOM")
    }

    useEffect(() => {
        if (!visibleOrders.length) {
            setActiveOrderId(null)
            return
        }
        if (!activeOrderId || !visibleOrders.some((o) => o.id === activeOrderId)) {
            setActiveOrderId(visibleOrders[0].id)
        }
    }, [visibleOrders, activeOrderId])

    const cancelOrder = useCallback(
        async (
            orderId: string,
            reasonType: ShopOrderCancellationReasonType,
            description: string,
            customerAtFault: boolean
        ) => {
            try {
                setSavingById((prev) => ({ ...prev, [orderId]: true }))
                await cancelVenueOrder(orderId, reasonType, description, customerAtFault)
                setCancelDialogOpen(false)
                await loadOrders()
            } catch (e) {
                setError(e instanceof Error ? e.message : t.venue.updateFailed)
            } finally {
                setSavingById((prev) => ({ ...prev, [orderId]: false }))
            }
        },
        [loadOrders, t.venue.updateFailed]
    )

    const removeOrderLine = useCallback(
        async (orderId: string, lineIndex: number) => {
            const key = `${orderId}-${lineIndex}`
            try {
                setRemovingLineKey(key)
                setError(null)
                await removeVenueOrderLine(orderId, lineIndex)
                await loadOrders()
            } catch (e) {
                setError(e instanceof Error ? e.message : t.venue.updateFailed)
            } finally {
                setRemovingLineKey((prev) => (prev === key ? null : prev))
            }
        },
        [loadOrders, t.venue.updateFailed]
    )

    const restoreCancellation = useCallback(
        async (orderId: string, status: RestorableFulfillmentStatus) => {
            try {
                setSavingById((prev) => ({ ...prev, [orderId]: true }))
                await restoreCancelledVenueOrder(orderId, status)
                setRestoreDialogOpen(false)
                await loadOrders()
            } catch (e) {
                setError(e instanceof Error ? e.message : t.venue.updateFailed)
            } finally {
                setSavingById((prev) => ({ ...prev, [orderId]: false }))
            }
        },
        [loadOrders, t.venue.updateFailed]
    )

    const patchOrder = useCallback(async (orderId: string, payload: VenuePatchPayload) => {
        try {
            setSavingById((prev) => ({ ...prev, [orderId]: true }))
            await fetchJSON(`${API_BASE}/api/v1/shop/venue/orders/${orderId}/status`, {
                method: "PATCH",
                body: JSON.stringify(payload),
            })
            await loadOrders()
        } catch (e) {
            setError(e instanceof Error ? e.message : t.venue.updateFailed)
        } finally {
            setSavingById((prev) => ({ ...prev, [orderId]: false }))
        }
    }, [loadOrders, t.venue.updateFailed])

    const saveCashTendered = useCallback(
        async (orderId: string, cashTenderedCents: number) => {
            await patchOrder(orderId, { cashTenderedCents })
        },
        [patchOrder]
    )

    const saveCashCreditReturned = useCallback(
        async (orderId: string, cashCreditReturned: boolean) => {
            await patchOrder(orderId, { cashCreditReturned })
        },
        [patchOrder]
    )

    const confirmPhoneCall = useCallback(async (orderId: string) => {
        try {
            setSavingById((prev) => ({ ...prev, [orderId]: true }))
            await fetchJSON(`${API_BASE}/api/v1/shop/venue/orders/${orderId}/phone-confirmed`, {
                method: "POST",
            })
            // Persist locally so the checkbox becomes read-only immediately, before the next reload.
            setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, phoneConfirmedByStaff: true } : o)))
            setPhoneConfirmedById((prev) => ({ ...prev, [orderId]: true }))
        } catch (e) {
            setError(e instanceof Error ? e.message : t.venue.updateFailed)
            setPhoneConfirmedById((prev) => ({ ...prev, [orderId]: false }))
        } finally {
            setSavingById((prev) => ({ ...prev, [orderId]: false }))
        }
    }, [t.venue.updateFailed])

    const shiftActive = Boolean(activeShift && !activeShift.endedAt)

    const handleStartShift = useCallback(
        async (members: { login: string; role: string }[]) => {
            const updated = await startVenueShift({ members })
            setActiveShift(updated)
        },
        []
    )

    const handleEndShift = useCallback(async () => {
        const updated = await endVenueShift()
        setActiveShift(updated)
    }, [])

    const handleAddShiftMember = useCallback(async (login: string, role: string) => {
        const updated = await addVenueShiftMember(login, role)
        setActiveShift(updated)
    }, [])

    const handleRemoveShiftMember = useCallback(async (login: string) => {
        const updated = await removeVenueShiftMember(login)
        setActiveShift(updated)
    }, [])

    const handleReplaceShiftMember = useCallback(
        async (login: string, newLogin: string, role: string) => {
            const updated = await replaceVenueShiftMember(login, newLogin, role)
            setActiveShift(updated)
        },
        []
    )

    return (
        <div className="mx-auto w-full max-w-[1920px] space-y-4 px-4 py-6 sm:px-6 lg:px-8">
            <div className="glass no-glass-hover rounded-2xl p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{t.venue.title}</h1>
                        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{t.venue.flowDescription}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => setCreateOrderOpen(true)}
                            disabled={!shiftActive}
                            className="h-10 rounded-xl bg-rose-600 px-4 text-sm font-medium text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {t.venue.createOrderButton}
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                void loadOrders()
                                void loadCouriers()
                            }}
                            className="h-10 rounded-xl border border-black/10 px-4 text-sm transition hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10"
                            disabled={loading}
                        >
                            {loading
                                ? t.common.loading
                                : newOrders.length > 0
                                  ? interp(t.venue.refreshWithNew, { count: newOrders.length })
                                  : t.venue.refresh}
                        </button>
                    </div>
                </div>
            </div>

            {shiftActive && activeShift ? (
                <div className="glass no-glass-hover flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3 sm:p-4">
                    <p className="text-sm text-zinc-700 dark:text-zinc-200">
                        {interp(t.venue.shiftActiveSummary, {
                            couriers: formatCountWord(
                                appLocale,
                                activeShift.members.filter((m) => !m.removedAt && m.role === "COURIER").length,
                                t.venue.shiftActiveCourierWord,
                            ),
                            venue: formatCountWord(
                                appLocale,
                                activeShift.members.filter((m) => !m.removedAt && m.role === "VENUE").length,
                                t.venue.shiftActiveVenueWord,
                            ),
                            cooks: formatCountWord(
                                appLocale,
                                activeShift.members.filter((m) => !m.removedAt && m.role === "KITCHEN").length,
                                t.venue.shiftActiveKitchenWord,
                            ),
                            time: activeShift.startedAt
                                ? new Date(activeShift.startedAt).toLocaleString(undefined, {
                                      day: "2-digit",
                                      month: "2-digit",
                                      year: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                      second: "2-digit",
                                  })
                                : "—",
                        })}
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => setShiftPanelOpen(true)}
                            className="h-9 rounded-xl border border-rose-500/40 px-3 text-sm text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400"
                        >
                            {t.venue.shiftTitle}
                        </button>
                        <button
                            type="button"
                            onClick={() => setEndShiftConfirmOpen(true)}
                            className="h-9 rounded-xl border border-rose-500/50 px-3 text-sm font-medium text-rose-600 transition hover:bg-rose-600 hover:text-white dark:text-rose-400 dark:hover:bg-rose-600 dark:hover:text-white"
                        >
                            {t.venue.shiftEndButton}
                        </button>
                    </div>
                </div>
            ) : null}

            {!shiftActive ? (
                <VenueShiftPanel
                    shift={activeShift}
                    staff={shiftStaff}
                    loading={shiftLoading}
                    onStart={handleStartShift}
                    onEnd={handleEndShift}
                    onAddMember={handleAddShiftMember}
                    onRemoveMember={handleRemoveShiftMember}
                    onReplaceMember={handleReplaceShiftMember}
                />
            ) : null}

            {error ? <p className="text-sm text-rose-600">{error}</p> : null}

            <div className="flex flex-col gap-4 lg:flex-row lg:items-start xl:gap-6">
                <section
                    ref={listPanelRef}
                    className="glass no-glass-hover flex w-full shrink-0 flex-col overflow-hidden rounded-2xl p-4 sm:p-6 lg:w-[min(100%,440px)] lg:min-w-[300px]"
                >
                    <div ref={listChromeRef} className="shrink-0">
                    <h2 className="text-sm font-semibold leading-5 text-zinc-600 dark:text-zinc-400">
                        {queuesTitle}
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-2">
                        {tabDefs.map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id as VenueTab)}
                                className={clsx(
                                    "h-8 rounded-lg border px-3 text-xs transition",
                                    activeTab === tab.id
                                        ? "border-rose-500/45 bg-rose-500/10 dark:border-rose-400/40 dark:bg-rose-500/15"
                                        : "border-black/10 hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10"
                                )}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="shrink-0 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                            {t.venue.dateFilterLabel}:
                        </span>
                        {dateFilterDefs.map((filter) => (
                            <button
                                key={filter.id}
                                type="button"
                                onClick={() => applyVenueDatePreset(filter.id)}
                                className={clsx(
                                    "h-8 shrink-0 whitespace-nowrap rounded-lg border px-3 text-xs transition",
                                    dateFilter === filter.id
                                        ? "border-sushiboss-brown/50 bg-sushiboss-brown/10 text-zinc-900 dark:text-zinc-100"
                                        : "border-black/10 hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10"
                                )}
                            >
                                {filter.label}
                            </button>
                        ))}
                        <span className="mx-0.5 hidden h-5 w-px bg-black/10 sm:block dark:bg-white/10" aria-hidden />
                        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center sm:gap-2">
                            <label className="flex min-w-0 flex-col gap-1 text-xs text-zinc-500 sm:flex-row sm:items-center sm:gap-1.5 dark:text-zinc-400">
                                <span className="whitespace-nowrap">{t.analytics.rangeFrom}</span>
                                <div className="min-w-0 sm:w-[9.5rem]">
                                    <DatePicker
                                        value={fromDate}
                                        onChange={onVenueFromChange}
                                        placeholder={t.analytics.rangeFrom}
                                        max={toDate || undefined}
                                    />
                                </div>
                            </label>
                            <label className="flex min-w-0 flex-col gap-1 text-xs text-zinc-500 sm:flex-row sm:items-center sm:gap-1.5 dark:text-zinc-400">
                                <span className="whitespace-nowrap">{t.analytics.rangeTo}</span>
                                <div className="min-w-0 sm:w-[9.5rem]">
                                    <DatePicker
                                        value={toDate}
                                        onChange={onVenueToChange}
                                        placeholder={t.analytics.rangeTo}
                                        min={fromDate || undefined}
                                    />
                                </div>
                            </label>
                        </div>
                    </div>
                    </div>
                    <div className="mt-3 min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-y-contain pr-0.5 max-h-[calc(3.5*6rem+2.5*0.5rem)] lg:max-h-none">
                        {visibleOrders.map((o) => {
                            const when = parseOrderDate(o.createdAt)
                            const active = activeOrderId === o.id
                            const createdText =
                                mounted && when
                                    ? interp(t.venue.orderCreatedWithDate, {
                                          date: dateFmt.format(when),
                                      })
                                    : "—"
                            return (
                                <button
                                    key={o.id}
                                    type="button"
                                    onClick={() => setActiveOrderId(o.id)}
                                    className={clsx(
                                        "w-full rounded-xl border p-3 text-left transition",
                                        active
                                            ? "border-rose-500/45 bg-rose-500/5 dark:border-rose-400/40 dark:bg-rose-500/10"
                                            : "border-black/10 bg-white/70 hover:bg-black/[0.03] dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
                                    )}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-mono text-xs text-zinc-500">#{shortOrderId(o.id)}</span>
                                    </div>
                                    <div className="mt-1 text-sm font-medium normal-case text-zinc-800 dark:text-zinc-200">
                                        {shopFulfillmentLabel(o.fulfillmentStatus, t.profile)} ·{" "}
                                        {shopPaymentMethodLabel(o.paymentMethod, t.profile, o.fulfillmentChannel)} ·{" "}
                                        {shopPaymentStatusLabel(o.paymentStatus, t.profile)}
                                    </div>
                                    <p className="mt-1 text-xs text-zinc-500">{createdText}</p>
                                    <div className="mt-2 flex flex-wrap gap-1.5">
                                        <span className="rounded-full border border-sushiboss-brown/45 bg-sushiboss-brown/15 px-2 py-0.5 text-[11px] font-medium text-sushiboss-brown dark:border-red-300/35 dark:text-red-100">
                                            {o.fulfillmentChannel === "PICKUP"
                                                ? t.profile.ordersChannelPickup
                                                : t.profile.ordersChannelDelivery}
                                        </span>
                                        <span
                                            className={clsx(
                                                "rounded-full border px-2 py-0.5 text-[11px] font-medium tabular-nums",
                                                o.desiredReadyAt
                                                    ? "border-sushiboss-brown/45 bg-sushiboss-brown/15 text-sushiboss-brown dark:border-red-300/35 dark:text-red-100"
                                                    : "border-black/10 text-zinc-600 dark:border-white/15 dark:text-zinc-300"
                                            )}
                                        >
                                            {o.desiredReadyAt
                                                ? formatFulfillmentInstant(
                                                      o.desiredReadyAt,
                                                      localeToBcp47Tag(appLocale),
                                                      o.cityId
                                                  )
                                                : t.profile.ordersAsap}
                                        </span>
                                    </div>
                                </button>
                            )
                        })}
                    </div>
                </section>

                <section ref={detailPanelRef} className="glass no-glass-hover min-w-0 flex-1 rounded-2xl p-4 sm:p-6">
                    {!activeOrder ? (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">{t.venue.selectOrder}</p>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <p className="font-mono text-xs text-zinc-500">#{activeOrder.id}</p>
                                    <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                                        {t.venue.orderHeading}
                                    </h3>
                                    <p className="mt-0.5 text-xs text-zinc-500">
                                        {(() => {
                                            const d = parseOrderDate(activeOrder.createdAt)
                                            return mounted && d && nowMs > 0
                                                ? interp(t.venue.timeOpenWithDuration, {
                                                      duration: formatVenueWait(
                                                          nowMs - d.getTime(),
                                                          t.venue
                                                      ),
                                                  })
                                                : "—"
                                        })()}
                                    </p>
                                </div>
                                <span className="rounded-full border border-black/15 px-3 py-1 text-sm font-medium normal-case dark:border-white/20">
                                    {shopFulfillmentLabel(activeOrder.fulfillmentStatus, t.profile)}
                                </span>
                            </div>

                            <ShopOrderFulfillmentCard
                                channel={activeOrder.fulfillmentChannel}
                                desiredReadyAt={activeOrder.desiredReadyAt}
                                cityId={activeOrder.cityId}
                                locale={localeToBcp47Tag(appLocale)}
                                labels={{
                                    sectionTitle: t.profile.ordersFulfillmentSection,
                                    pickup: t.profile.ordersChannelPickup,
                                    delivery: t.profile.ordersChannelDelivery,
                                    asap: t.profile.ordersAsap,
                                    readyAt: t.profile.ordersReadyAt,
                                }}
                                action={
                                    activeOrder.fulfillmentStatus === "NEW" ||
                                    activeOrder.fulfillmentStatus === "PREPARING" ||
                                    activeOrder.fulfillmentStatus === "READY_FOR_PICKUP" ? (
                                        <InfoTooltip
                                            inline
                                            text={t.venue.shiftActionsBlockedHint}
                                            show={!shiftActive}
                                        >
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setFulfillmentDraft(activeOrder)
                                                    setEditFulfillmentOpen(true)
                                                }}
                                                disabled={!shiftActive || Boolean(savingById[activeOrder.id])}
                                                className="inline-flex items-center gap-1.5 rounded-xl border border-sushiboss-brown/35 bg-sushiboss-brown/10 px-2.5 py-1.5 text-xs font-semibold text-sushiboss-brown transition hover:bg-sushiboss-brown/16 disabled:opacity-50 dark:border-red-300/30 dark:text-red-100"
                                            >
                                                <Pencil size={12} strokeWidth={2} aria-hidden />
                                                {t.venue.editFulfillmentButton}
                                            </button>
                                        </InfoTooltip>
                                    ) : null
                                }
                            />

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
                                                <InfoTooltip inline text={t.venue.shiftActionsBlockedHint} show={!shiftActive}>
                                                    <a
                                                        href={shiftActive ? `tel:${activeOrder.customerPhone.trim()}` : undefined}
                                                        aria-disabled={!shiftActive}
                                                        className={clsx(
                                                            "inline-flex items-center gap-1 rounded-md border border-rose-500/40 px-2 py-0.5 text-xs text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400",
                                                            !shiftActive && "pointer-events-none opacity-50",
                                                        )}
                                                    >
                                                        <Phone size={12} />
                                                        {t.venue.quickCall}
                                                    </a>
                                                </InfoTooltip>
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
                                            {shopPaymentMethodLabel(
                                                activeOrder.paymentMethod,
                                                t.profile,
                                                activeOrder.fulfillmentChannel
                                            )}
                                        </span>
                                        <span className="rounded-full border border-black/10 bg-white/80 px-2.5 py-1 text-xs font-medium text-zinc-800 dark:border-white/15 dark:bg-white/10 dark:text-zinc-200">
                                            {shopPaymentStatusLabel(activeOrder.paymentStatus, t.profile)}
                                        </span>
                                    </div>
                                    <ShopOrderPaymentDuePanel
                                        order={activeOrder}
                                        variant="venue"
                                        embedded
                                        hideFooterTotal
                                        compactCashCollect
                                        staffCashCredit
                                        cashCreditSaving={Boolean(savingById[activeOrder.id])}
                                        onCashCreditReturnedChange={(returned) =>
                                            saveCashCreditReturned(activeOrder.id, returned)
                                        }
                                        cashTenderedEditable={
                                            shiftActive &&
                                            activeOrder.paymentMethod === "CASH_ON_DELIVERY" &&
                                            activeOrder.paymentStatus === "UNPAID" &&
                                            (activeOrder.fulfillmentStatus === "NEW" ||
                                                activeOrder.fulfillmentStatus === "PREPARING" ||
                                                (activeOrder.fulfillmentChannel === "PICKUP" &&
                                                    activeOrder.fulfillmentStatus === "READY_FOR_PICKUP"))
                                        }
                                        cashTenderedSaving={Boolean(savingById[activeOrder.id])}
                                        onCashTenderedSave={(cents) => saveCashTendered(activeOrder.id, cents)}
                                        labels={{
                                            paidOnline: t.shop.orderPaidOnline,
                                            collectAtDelivery:
                                                activeOrder.fulfillmentChannel === "PICKUP"
                                                    ? t.shop.orderCollectAtPickup
                                                    : t.shop.orderCollectAtDelivery,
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

                            {activeOrder.deliveryAddress ? (
                                <ShopOrderDeliveryCard
                                    address={{
                                        line1: activeOrder.deliveryAddress.line1 ?? "",
                                        line2: activeOrder.deliveryAddress.line2 ?? "",
                                        city: activeOrder.deliveryAddress.city ?? "",
                                        postalCode: activeOrder.deliveryAddress.postalCode ?? "",
                                        country: activeOrder.deliveryAddress.country ?? "",
                                        note: activeOrder.deliveryAddress.note ?? "",
                                        latitude: activeOrder.deliveryAddress.latitude,
                                        longitude: activeOrder.deliveryAddress.longitude,
                                        placeId: activeOrder.deliveryAddress.placeId,
                                    }}
                                    sectionTitle={
                                        activeOrder.fulfillmentChannel === "PICKUP"
                                            ? t.venue.pickupLocationSection
                                            : t.venue.deliveryAddressSection
                                    }
                                    courierNoteLabel={t.profile.ordersCourierNote}
                                />
                            ) : null}

                            <div className="rounded-xl border border-black/10 bg-white/60 p-3 text-sm dark:border-white/10 dark:bg-white/5">
                                <div className="mb-2 flex items-center justify-between gap-2">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                                        {t.profile.ordersItems}
                                    </p>
                                    {activeOrder.fulfillmentStatus === "NEW" ||
                                    activeOrder.fulfillmentStatus === "PREPARING" ? (
                                        <InfoTooltip inline text={t.venue.shiftActionsBlockedHint} show={!shiftActive}>
                                            <button
                                                type="button"
                                                onClick={() => setAddItemsOpen(true)}
                                                disabled={!shiftActive}
                                                className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-600 transition hover:bg-rose-500/10 disabled:opacity-50 dark:text-rose-400"
                                            >
                                                {t.venue.addItemsOpenButton}
                                            </button>
                                        </InfoTooltip>
                                    ) : null}
                                </div>
                                {activeOrder.fulfillmentStatus === "PREPARING" ? (
                                    <p className="mb-2 text-xs text-zinc-500">{t.venue.packingHint}</p>
                                ) : null}
                                <ShopOrderLinesList
                                    lines={activeOrder.items}
                                    locale={appLocale}
                                    useLocalizedNames
                                    dueBadgesActive={orderItemDueBadgesActive(activeOrder)}
                                    labels={{
                                        itemDueAtDelivery: t.shop.itemDueAtDelivery,
                                        itemsAddedAfterPaymentDue: t.shop.itemsAddedAfterPaymentDue,
                                    }}
                                    renderLineLeading={(line, lineIdx) => {
                                        const packed = Boolean(line.packedByVenue)
                                        const canTogglePack = activeOrder.fulfillmentStatus === "PREPARING"
                                        if (canTogglePack) {
                                            return (
                                                <LuxuryCheckbox
                                                    checked={packed}
                                                    disabled={Boolean(savingById[activeOrder.id]) || !shiftActive}
                                                    aria-label={interp(t.venue.linePackedAria, {
                                                        name: line.nameSnapshot,
                                                    })}
                                                    onChange={(next) =>
                                                        void patchOrder(activeOrder.id, {
                                                            linePackedIndex: lineIdx,
                                                            linePackedProductId: line.productId,
                                                            linePacked: next,
                                                        })
                                                    }
                                                />
                                            )
                                        }
                                        return <span className="h-5 w-5" aria-hidden />
                                    }}
                                    renderLineTrailing={(line, lineIdx) => {
                                        const packed = Boolean(line.packedByVenue)
                                        const canEditLine =
                                            activeOrder.fulfillmentStatus === "NEW" ||
                                            activeOrder.fulfillmentStatus === "PREPARING"
                                        const canRemoveLine =
                                            canEditLine &&
                                            isVenueOrderLineRemovable(line, {
                                                fulfillmentStatus: activeOrder.fulfillmentStatus,
                                                paymentMethod: activeOrder.paymentMethod,
                                                paymentStatus: activeOrder.paymentStatus,
                                                lineCount: activeOrder.items.length,
                                            })
                                        const removingThisLine =
                                            removingLineKey === `${activeOrder.id}-${lineIdx}`
                                        return (
                                            <>
                                                {canRemoveLine ? (
                                                    <InfoTooltip inline text={t.venue.shiftActionsBlockedHint} show={!shiftActive}>
                                                        <button
                                                            type="button"
                                                            onClick={() => void removeOrderLine(activeOrder.id, lineIdx)}
                                                            disabled={
                                                                !shiftActive ||
                                                                removingThisLine ||
                                                                Boolean(savingById[activeOrder.id])
                                                            }
                                                            className="flex h-8 w-8 items-center justify-center rounded-md border border-rose-500/40 text-rose-600 transition hover:bg-rose-500/10 disabled:opacity-50 dark:text-rose-400"
                                                            aria-label={t.venue.removeLineButton}
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </InfoTooltip>
                                                ) : null}
                                                {canEditLine && !packed ? (
                                                    <InfoTooltip inline text={t.venue.shiftActionsBlockedHint} show={!shiftActive}>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setLineAddonsFor({
                                                                    lineIndex: lineIdx,
                                                                    productId: line.productId,
                                                                    productName: line.nameSnapshot,
                                                                })
                                                            }
                                                            disabled={!shiftActive}
                                                            className="rounded-md border border-rose-500/40 px-2 py-1 text-xs text-rose-600 transition hover:bg-rose-500/10 disabled:opacity-50 dark:text-rose-400"
                                                        >
                                                            {t.venue.lineAddonsOpenButton}
                                                        </button>
                                                    </InfoTooltip>
                                                ) : null}
                                                <span className="tabular-nums text-[15px] font-medium text-zinc-800 dark:text-zinc-200">
                                                    {formatCzkFromCents(line.unitPriceCents * line.quantity)}
                                                </span>
                                            </>
                                        )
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
                                    collectDueLabel={
                                        activeOrder.fulfillmentChannel === "PICKUP"
                                            ? t.shop.orderCollectAtPickup
                                            : t.shop.orderCollectAtDelivery
                                    }
                                />
                            </div>

                            {activeOrder.fulfillmentStatus === "CANCELLED" ? (
                                <VenueOrderCancellationCard
                                    orderId={activeOrder.id}
                                    reasonType={activeOrder.cancellationReasonType}
                                    description={activeOrder.cancellationReasonDescription}
                                    cancelledAt={activeOrder.cancelledAt}
                                    cancelledByLogin={activeOrder.cancelledByLogin}
                                    customerAtFault={Boolean(activeOrder.customerAtFault)}
                                    formatDate={(raw) => {
                                        const when = parseOrderDate(raw)
                                        return when ? dateFmt.format(when) : null
                                    }}
                                    restoring={Boolean(savingById[activeOrder.id])}
                                    onRestoreClick={() => setRestoreDialogOpen(true)}
                                />
                            ) : null}

                            {(activeOrder.fulfillmentStatus === "NEW" ||
                                activeOrder.fulfillmentStatus === "READY_FOR_PICKUP") && (
                                <div className="rounded-xl border border-black/10 bg-white/60 p-3 text-sm dark:border-white/10 dark:bg-white/5">
                                    {activeOrder.fulfillmentStatus === "NEW" ? (
                                        <div className="space-y-3">
                                            {activeOrder.phoneConfirmedByStaff ? (
                                                <label className="flex items-start gap-2">
                                                    <input
                                                        type="checkbox"
                                                        checked
                                                        disabled
                                                        readOnly
                                                        className="mt-0.5 h-4 w-4 shrink-0 cursor-not-allowed"
                                                    />
                                                    <span className="text-xs text-zinc-700 dark:text-zinc-300">
                                                        {t.venue.confirmPhoneCallBeforeAccept}
                                                    </span>
                                                </label>
                                            ) : (
                                                <label className="flex items-start gap-2">
                                                    <input
                                                        type="checkbox"
                                                        checked={Boolean(phoneConfirmedById[activeOrder.id])}
                                                        disabled={Boolean(savingById[activeOrder.id])}
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                setPhoneConfirmedById((prev) => ({
                                                                    ...prev,
                                                                    [activeOrder.id]: true,
                                                                }))
                                                                void confirmPhoneCall(activeOrder.id)
                                                            }
                                                        }}
                                                        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer disabled:cursor-not-allowed"
                                                    />
                                                    <span className="text-xs text-zinc-700 dark:text-zinc-300">
                                                        {t.venue.confirmPhoneCallBeforeAccept}
                                                    </span>
                                                </label>
                                            )}
                                            <div className="flex flex-wrap gap-2">
                                                {!shiftActive ? (
                                                    <InfoTooltip text={t.venue.shiftActionsBlockedHint}>
                                                        <button
                                                            type="button"
                                                            className="btn-primary cursor-not-allowed opacity-50"
                                                            disabled
                                                            aria-disabled="true"
                                                        >
                                                            {t.venue.acceptForPreparation}
                                                        </button>
                                                    </InfoTooltip>
                                                ) : phoneConfirmedById[activeOrder.id] ? (
                                                    <button
                                                        type="button"
                                                        className="btn-primary"
                                                        disabled={Boolean(savingById[activeOrder.id])}
                                                        onClick={() =>
                                                            void patchOrder(activeOrder.id, {
                                                                fulfillmentStatus: "PREPARING",
                                                            })
                                                        }
                                                    >
                                                        {t.venue.acceptForPreparation}
                                                    </button>
                                                ) : (
                                                    <InfoTooltip text={t.venue.acceptDisabledPhoneHint}>
                                                        <button
                                                            type="button"
                                                            className="btn-primary cursor-not-allowed opacity-50"
                                                            disabled
                                                            aria-disabled="true"
                                                        >
                                                            {t.venue.acceptForPreparation}
                                                        </button>
                                                    </InfoTooltip>
                                                )}
                                            </div>
                                        </div>
                                    ) : null}

                                    {activeOrder.fulfillmentStatus === "READY_FOR_PICKUP" ? (
                                        activeOrder.fulfillmentChannel === "PICKUP" ? (
                                            <div className="space-y-3">
                                                {(() => {
                                                    const unpaidCollect =
                                                        (activeOrder.paymentMethod === "CASH_ON_DELIVERY" ||
                                                            activeOrder.paymentMethod === "TERMINAL_ON_DELIVERY") &&
                                                        activeOrder.paymentStatus !== "PAID"
                                                    const changeCents = activeOrder.changeDueCents ?? 0
                                                    const needsChangeConfirm =
                                                        activeOrder.paymentMethod === "CASH_ON_DELIVERY" &&
                                                        changeCents > 0
                                                    const payOk =
                                                        !unpaidCollect ||
                                                        Boolean(pickupPaidConfirmedById[activeOrder.id])
                                                    const changeOk =
                                                        !needsChangeConfirm ||
                                                        Boolean(pickupChangeConfirmedById[activeOrder.id])
                                                    const cashCreditOk = orderCashCreditDueCents(activeOrder) <= 0
                                                    const canCollect =
                                                        shiftActive &&
                                                        payOk &&
                                                        changeOk &&
                                                        cashCreditOk &&
                                                        !savingById[activeOrder.id]
                                                    const blockedHint = !shiftActive
                                                        ? t.venue.shiftActionsBlockedHint
                                                        : unpaidCollect && !payOk
                                                          ? t.venue.confirmCashCollectedAtPickup
                                                          : needsChangeConfirm && !changeOk
                                                            ? t.venue.confirmChangeReturnedAtPickup
                                                            : !cashCreditOk
                                                              ? t.venue.confirmCashCreditReturnedHint
                                                              : null
                                                    return (
                                                        <>
                                                            {unpaidCollect ? (
                                                                <label className="flex cursor-pointer items-start gap-2.5">
                                                                    <LuxuryCheckbox
                                                                        checked={Boolean(
                                                                            pickupPaidConfirmedById[activeOrder.id]
                                                                        )}
                                                                        onChange={next =>
                                                                            setPickupPaidConfirmedById(prev => ({
                                                                                ...prev,
                                                                                [activeOrder.id]: next,
                                                                            }))
                                                                        }
                                                                        aria-label={t.venue.confirmCashCollectedAtPickup}
                                                                    />
                                                                    <span className="text-sm leading-snug text-zinc-800 dark:text-zinc-200">
                                                                        {t.venue.confirmCashCollectedAtPickup}
                                                                    </span>
                                                                </label>
                                                            ) : null}
                                                            {needsChangeConfirm ? (
                                                                <label className="flex cursor-pointer items-start gap-2.5">
                                                                    <LuxuryCheckbox
                                                                        checked={Boolean(
                                                                            pickupChangeConfirmedById[activeOrder.id]
                                                                        )}
                                                                        onChange={next =>
                                                                            setPickupChangeConfirmedById(prev => ({
                                                                                ...prev,
                                                                                [activeOrder.id]: next,
                                                                            }))
                                                                        }
                                                                        aria-label={t.venue.confirmChangeReturnedAtPickup}
                                                                    />
                                                                    <span className="text-sm leading-snug text-zinc-800 dark:text-zinc-200">
                                                                        {t.venue.confirmChangeReturnedAtPickupWithAmount.replace(
                                                                            "{amount}",
                                                                            formatCzkFromCents(changeCents)
                                                                        )}
                                                                    </span>
                                                                </label>
                                                            ) : null}
                                                            {canCollect ? (
                                                                <button
                                                                    type="button"
                                                                    className="btn-primary"
                                                                    onClick={() =>
                                                                        void patchOrder(activeOrder.id, {
                                                                            fulfillmentStatus: "DELIVERED",
                                                                        })
                                                                    }
                                                                >
                                                                    {t.venue.markCollected}
                                                                </button>
                                                            ) : (
                                                                <InfoTooltip
                                                                    inline
                                                                    text={blockedHint ?? t.venue.markCollected}
                                                                    show={Boolean(blockedHint)}
                                                                >
                                                                    <button
                                                                        type="button"
                                                                        className="btn-primary cursor-not-allowed opacity-50"
                                                                        disabled
                                                                        aria-disabled="true"
                                                                    >
                                                                        {t.venue.markCollected}
                                                                    </button>
                                                                </InfoTooltip>
                                                            )}
                                                        </>
                                                    )
                                                })()}
                                            </div>
                                        ) : (
                                        <>
                                            <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                                                {t.venue.assignCourier}
                                            </p>
                                            <div className="mt-3 space-y-3">
                                                <VenueCourierCombobox
                                                    couriers={venueCouriers}
                                                    value={selectedVenueCourier}
                                                    onChange={(c) => {
                                                        setCourierLoginDraftById((prev) => ({
                                                            ...prev,
                                                            [activeOrder.id]: c?.login ?? "",
                                                        }))
                                                    }}
                                                    placeholder={t.venue.selectCourierPlaceholder}
                                                    emptyLabel={t.venue.noCouriersForLocation}
                                                    noMatchLabel={t.venue.noCourierMatches}
                                                    formatLabel={venueCourierLabel}
                                                />
                                                {activeOrder.paymentMethod === "CASH_ON_DELIVERY" ? (
                                                    <label className="flex cursor-pointer items-start gap-2">
                                                        <input
                                                            type="checkbox"
                                                            checked={Boolean(cashChangeConfirmedById[activeOrder.id])}
                                                            onChange={(e) =>
                                                                setCashChangeConfirmedById((prev) => ({
                                                                    ...prev,
                                                                    [activeOrder.id]: e.target.checked,
                                                                }))
                                                            }
                                                            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer"
                                                        />
                                                        <span className="text-xs text-zinc-700 dark:text-zinc-300">
                                                            {(activeOrder.changeDueCents ?? 0) > 0
                                                                ? t.venue.confirmCashChangeGivenToCourierWithAmount.replace(
                                                                      "{amount}",
                                                                      formatCzkFromCents(activeOrder.changeDueCents ?? 0)
                                                                  )
                                                                : t.venue.confirmCashChangeGivenToCourier}
                                                        </span>
                                                    </label>
                                                ) : null}
                                                {(() => {
                                                    const needsCashChangeConfirm =
                                                        activeOrder.paymentMethod === "CASH_ON_DELIVERY"
                                                    const cashChangeOk =
                                                        !needsCashChangeConfirm ||
                                                        Boolean(cashChangeConfirmedById[activeOrder.id])
                                                    const canHandOff =
                                                        Boolean(selectedVenueCourier) &&
                                                        shiftActive &&
                                                        cashChangeOk &&
                                                        !savingById[activeOrder.id]
                                                    const blockedHint = !shiftActive
                                                        ? t.venue.shiftActionsBlockedHint
                                                        : needsCashChangeConfirm && !cashChangeOk
                                                          ? t.venue.handOffDisabledCashChangeHint
                                                          : null
                                                    if (canHandOff) {
                                                        return (
                                                            <button
                                                                type="button"
                                                                className="btn-primary"
                                                                onClick={() => {
                                                                    const sel = selectedVenueCourier
                                                                    if (!sel) return
                                                                    void patchOrder(activeOrder.id, {
                                                                        assignedCourierLogin: sel.login,
                                                                        fulfillmentStatus: "OUT_FOR_DELIVERY",
                                                                    })
                                                                }}
                                                            >
                                                                {t.venue.assignAndHandOff}
                                                            </button>
                                                        )
                                                    }
                                                    return (
                                                        <InfoTooltip
                                                            inline
                                                            text={blockedHint ?? t.venue.selectCourierPlaceholder}
                                                            show={Boolean(blockedHint)}
                                                        >
                                                            <button
                                                                type="button"
                                                                className="btn-primary cursor-not-allowed opacity-50"
                                                                disabled
                                                                aria-disabled="true"
                                                            >
                                                                {t.venue.assignAndHandOff}
                                                            </button>
                                                        </InfoTooltip>
                                                    )
                                                })()}
                                            </div>
                                        </>
                                        )
                                    ) : null}
                                </div>
                            )}

                            {activeOrder.fulfillmentStatus !== "DELIVERED" &&
                            activeOrder.fulfillmentStatus !== "CANCELLED" ? (
                                <div className="flex flex-wrap justify-end">
                                    <InfoTooltip inline text={t.venue.shiftActionsBlockedHint} show={!shiftActive}>
                                        <button
                                            type="button"
                                            className="rounded-xl border border-rose-500/50 px-4 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-600 hover:text-white disabled:opacity-60"
                                            disabled={Boolean(savingById[activeOrder.id]) || !shiftActive}
                                            onClick={() => setCancelDialogOpen(true)}
                                        >
                                            {t.venue.cancelOrder}
                                        </button>
                                    </InfoTooltip>
                                </div>
                            ) : null}
                        </div>
                    )}
                </section>
            </div>
            <OrderCancelDialog
                open={cancelDialogOpen}
                onClose={() => setCancelDialogOpen(false)}
                disabled={activeOrder ? Boolean(savingById[activeOrder.id]) : false}
                onConfirm={(reasonType, description, customerAtFault) => {
                    if (!activeOrder) return
                    void cancelOrder(activeOrder.id, reasonType, description, customerAtFault)
                }}
            />
            <OrderRestoreDialog
                open={restoreDialogOpen}
                onClose={() => setRestoreDialogOpen(false)}
                defaultRestoreStatus={activeOrder?.fulfillmentStatusBeforeCancellation}
                assignedCourierLogin={activeOrder?.assignedCourierLogin}
                disabled={activeOrder ? Boolean(savingById[activeOrder.id]) : false}
                onConfirm={(status) => {
                    if (!activeOrder) return
                    void restoreCancellation(activeOrder.id, status)
                }}
            />
            <VenueCreateOrderDialog
                open={createOrderOpen}
                onClose={() => setCreateOrderOpen(false)}
                onCreated={(orderId) => {
                    setActiveOrderId(orderId)
                    setActiveTab("NEW")
                    void loadOrders()
                }}
            />
            <VenueEditFulfillmentDialog
                open={editFulfillmentOpen && Boolean(fulfillmentDraft)}
                order={fulfillmentDraft}
                onClose={() => {
                    setEditFulfillmentOpen(false)
                    setFulfillmentDraft(null)
                }}
                onSaved={() => void loadOrders()}
            />
            {activeOrder ? (
                <VenueAddItemsDialog
                    open={addItemsOpen}
                    onClose={() => setAddItemsOpen(false)}
                    orderId={activeOrder.id}
                    cityId={activeOrder.cityId}
                    onAdded={() => void loadOrders()}
                />
            ) : null}
            {activeOrder && lineAddonsFor ? (
                <VenueLineAddonsDialog
                    open={Boolean(lineAddonsFor)}
                    onClose={() => setLineAddonsFor(null)}
                    orderId={activeOrder.id}
                    productId={lineAddonsFor.productId}
                    productName={lineAddonsFor.productName}
                    cityId={activeOrder.cityId}
                    initialSelectedOptions={(activeOrder.items ?? [])
                        .filter((_, idx) => idx === lineAddonsFor.lineIndex)
                        .flatMap((it) =>
                            (it.selectedOptions ?? [])
                                .filter((o) => Boolean(o.optionId))
                                .map((o) => ({
                                    optionId: o.optionId!,
                                    quantity: o.quantity ?? 1,
                                }))
                        )}
                    onAdded={() => void loadOrders()}
                />
            ) : null}
            {shiftPanelOpen && shiftActive ? (
                <ShiftPanelModal onClose={() => setShiftPanelOpen(false)}>
                    <VenueShiftPanel
                        shift={activeShift}
                        staff={shiftStaff}
                        loading={shiftLoading}
                        compact
                        onStart={handleStartShift}
                        onEnd={handleEndShift}
                        onAddMember={handleAddShiftMember}
                        onRemoveMember={handleRemoveShiftMember}
                        onReplaceMember={handleReplaceShiftMember}
                    />
                </ShiftPanelModal>
            ) : null}
            {endShiftConfirmOpen && shiftActive ? (
                <EndShiftConfirmDialog
                    prompt={t.venue.shiftEndConfirmPrompt}
                    cancelLabel={t.venue.shiftCancel}
                    confirmLabel={t.venue.shiftEndConfirm}
                    onClose={() => setEndShiftConfirmOpen(false)}
                    onConfirm={async () => {
                        await handleEndShift()
                        setEndShiftConfirmOpen(false)
                    }}
                />
            ) : null}
        </div>
    )
}

function EndShiftConfirmDialog({
    prompt,
    cancelLabel,
    confirmLabel,
    onClose,
    onConfirm,
}: {
    prompt: string
    cancelLabel: string
    confirmLabel: string
    onClose: () => void
    onConfirm: () => Promise<void>
}) {
    const [busy, setBusy] = useState(false)
    return createPortal(
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden />
            <div
                role="dialog"
                aria-modal="true"
                className="relative w-full max-w-md rounded-2xl border border-rose-500/40 bg-zinc-100 p-5 shadow-2xl dark:border-rose-400/30 dark:bg-[#0f1612]"
            >
                <p className="text-sm text-zinc-700 dark:text-zinc-200">{prompt}</p>
                <div className="mt-4 flex flex-wrap justify-end gap-2">
                    <button
                        type="button"
                        disabled={busy}
                        onClick={onClose}
                        className="rounded-xl border border-black/15 px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-black/[0.04] disabled:opacity-50 dark:border-sushiboss-ash/25 dark:text-sushiboss-dust dark:hover:bg-white/[0.06]"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                            setBusy(true)
                            try {
                                await onConfirm()
                            } finally {
                                setBusy(false)
                            }
                        }}
                        className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-500 disabled:opacity-50"
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    )
}

function ShiftPanelModal({ onClose, children }: { onClose: () => void; children: ReactNode }) {
    return createPortal(
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden />
            <div
                role="dialog"
                aria-modal="true"
                className="relative w-full max-w-lg max-h-[90dvh] overflow-auto rounded-2xl border border-black/10 bg-zinc-100 p-5 shadow-2xl dark:border-sushiboss-ash/20 dark:bg-[#0f1612]"
            >
                <div className="mb-3 flex justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-black/10 bg-white/90 text-zinc-800 transition hover:bg-zinc-50 dark:border-white/10 dark:bg-black/60 dark:text-sushiboss-dust dark:hover:bg-black/80"
                        aria-label="Close"
                    >
                        ✕
                    </button>
                </div>
                {children}
            </div>
        </div>,
        document.body
    )
}
