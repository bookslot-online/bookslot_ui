"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import clsx from "clsx"
import {
    Banknote,
    Ban,
    Bike,
    ChefHat,
    Globe,
    PackageCheck,
    Receipt,
    RefreshCw,
    ShoppingBag,
    Timer,
    TrendingUp,
} from "lucide-react"
import { useTranslation } from "@/lib/i18n/useTranslation"
import type { AnalyticsTranslations } from "@/lib/i18n/types"
import {
    boundsForPreset,
    fetchAnalyticsStaff,
    fetchAnalyticsSummary,
    fillDayBuckets,
    formatCzk,
    formatDurationSeconds,
    type RangePreset,
    type ShopAnalyticsStaff,
    type ShopAnalyticsSummary,
} from "@/lib/sushiboss/shopAnalytics"
import { AnalyticsDashboardSkeleton } from "@/components/sushiboss/analytics/AnalyticsDashboardSkeleton"
import { AnalyticsOrderChannelPanel } from "@/components/sushiboss/analytics/AnalyticsOrderChannelPanel"
import { AnalyticsStatCard } from "@/components/sushiboss/analytics/AnalyticsStatCard"
import { AnalyticsStaffFilter, staffOptionLabel } from "@/components/sushiboss/analytics/AnalyticsStaffFilter"
import { AnalyticsChannelDayChart, AnalyticsDeliveryTimeChart } from "@/components/sushiboss/analytics/AnalyticsCharts"
import { AnalyticsTransitions, type TransitionDef } from "@/components/sushiboss/analytics/AnalyticsTransitions"
import { AnalyticsLeaderboard } from "@/components/sushiboss/analytics/AnalyticsLeaderboard"
import { DatePicker } from "@/components/ui/DatePicker"

const PRESETS: RangePreset[] = ["today", "7d", "30d", "90d"]

const PRESET_LABEL_KEY: Record<RangePreset, keyof AnalyticsTranslations> = {
    today: "presetToday",
    "7d": "preset7d",
    "30d": "preset30d",
    "90d": "preset90d",
}

function hasRole(roles: string[] | null | undefined, role: string): boolean {
    return !!roles && roles.includes(role)
}

export default function AnalyticsPage() {
    const t = useTranslation()
    const a = t.analytics

    const initial = useMemo(() => boundsForPreset("30d"), [])
    const [fromDate, setFromDate] = useState(initial.from)
    const [toDate, setToDate] = useState(initial.to)
    const [activePreset, setActivePreset] = useState<RangePreset | null>("30d")
    const [staffLogin, setStaffLogin] = useState<string | null>(null)

    const [staff, setStaff] = useState<ShopAnalyticsStaff[]>([])
    const [staffLoading, setStaffLoading] = useState(true)
    const [summary, setSummary] = useState<ShopAnalyticsSummary | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const loadStaff = useCallback(async () => {
        try {
            setStaffLoading(true)
            const list = await fetchAnalyticsStaff()
            setStaff(list)
        } catch {
            setStaff([])
        } finally {
            setStaffLoading(false)
        }
    }, [])

    const loadSummary = useCallback(async () => {
        try {
            setLoading(true)
            setError(null)
            setSummary(null)
            const data = await fetchAnalyticsSummary(fromDate, toDate, staffLogin)
            setSummary(data)
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : a.loadFailed)
            setSummary(null)
        } finally {
            setLoading(false)
        }
    }, [fromDate, toDate, staffLogin, a.loadFailed])

    useEffect(() => {
        void loadStaff()
    }, [loadStaff])

    useEffect(() => {
        void loadSummary()
    }, [loadSummary])

    const applyPreset = (preset: RangePreset) => {
        const b = boundsForPreset(preset)
        setFromDate(b.from)
        setToDate(b.to)
        setActivePreset(preset)
    }

    const onFromChange = (v: string) => {
        setFromDate(v)
        setActivePreset(null)
    }

    const onToChange = (v: string) => {
        setToDate(v)
        setActivePreset(null)
    }

    const onStaffChange = (login: string | null) => {
        setStaffLogin(login)
    }

    const selectedStaff = staff.find((s) => s.login === staffLogin) ?? null
    const showKitchen = hasRole(summary?.staffRoles, "VENUE") || hasRole(summary?.staffRoles, "ADMIN")
    const showCook = hasRole(summary?.staffRoles, "KITCHEN")
    const showCourier = hasRole(summary?.staffRoles, "COURIER")
    const skeletonShowKitchen =
        hasRole(selectedStaff?.roles, "VENUE") || hasRole(selectedStaff?.roles, "ADMIN")
    const skeletonShowCook = hasRole(selectedStaff?.roles, "KITCHEN")
    const skeletonShowCourier = hasRole(selectedStaff?.roles, "COURIER")
    const hasDelivered = !!summary && summary.deliveredOrdersCount > 0

    return (
        <div className="mx-auto w-full max-w-[1920px] space-y-4 px-4 py-6 sm:px-6 lg:px-8">
            <Header a={a} loading={loading} onRefresh={() => void loadSummary()} />

            <FiltersBar
                a={a}
                activePreset={activePreset}
                onPreset={applyPreset}
                fromDate={fromDate}
                toDate={toDate}
                onFromChange={onFromChange}
                onToChange={onToChange}
                staff={staff}
                staffLoading={staffLoading}
                selectedLogin={staffLogin}
                onStaffChange={onStaffChange}
            />

            {selectedStaff ? (
                <ScopedBanner a={a} name={staffOptionLabel(selectedStaff, a)} onClear={() => onStaffChange(null)} />
            ) : null}

            {error ? <div className="text-sm text-rose-600 dark:text-rose-400">{error}</div> : null}

            {loading ? (
                <AnalyticsDashboardSkeleton
                    scoped={!!staffLogin}
                    showKitchen={skeletonShowKitchen}
                    showCook={skeletonShowCook}
                    showCourier={skeletonShowCourier}
                />
            ) : summary ? (
                <Dashboard
                    a={a}
                    summary={summary}
                    fromDate={fromDate}
                    toDate={toDate}
                    showKitchen={showKitchen}
                    showCook={showCook}
                    showCourier={showCourier}
                    scoped={!!staffLogin}
                    hasDelivered={hasDelivered}
                />
            ) : null}
        </div>
    )
}

function Header({
    a,
    loading,
    onRefresh,
}: {
    a: AnalyticsTranslations
    loading: boolean
    onRefresh: () => void
}) {
    return (
        <div className="glass no-glass-hover rounded-2xl p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 sm:text-3xl">{a.title}</h1>
                    <p className="mt-1 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">{a.subtitle}</p>
                </div>
                <button
                    type="button"
                    onClick={onRefresh}
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-black/10 px-4 text-sm transition hover:bg-black/5 disabled:opacity-50 dark:border-white/10 dark:hover:bg-white/10"
                    disabled={loading}
                >
                    <RefreshCw className={clsx("h-4 w-4", loading && "animate-spin")} />
                    {loading ? "…" : a.refresh}
                </button>
            </div>
        </div>
    )
}

function FiltersBar({
    a,
    activePreset,
    onPreset,
    fromDate,
    toDate,
    onFromChange,
    onToChange,
    staff,
    staffLoading,
    selectedLogin,
    onStaffChange,
}: {
    a: AnalyticsTranslations
    activePreset: RangePreset | null
    onPreset: (p: RangePreset) => void
    fromDate: string
    toDate: string
    onFromChange: (v: string) => void
    onToChange: (v: string) => void
    staff: ShopAnalyticsStaff[]
    staffLoading: boolean
    selectedLogin: string | null
    onStaffChange: (login: string | null) => void
}) {
    return (
        <div className="glass no-glass-hover rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-end gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    {PRESETS.map((p) => (
                        <button
                            key={p}
                            type="button"
                            onClick={() => onPreset(p)}
                            className={clsx(
                                "h-9 rounded-lg border px-3 text-sm transition",
                                activePreset === p
                                    ? "border-rose-500/45 bg-rose-500/10 dark:border-rose-400/40 dark:bg-rose-500/15"
                                    : "border-black/10 hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10",
                            )}
                        >
                            {a[PRESET_LABEL_KEY[p]]}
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
                <div className="ms-auto w-full sm:w-auto sm:min-w-[16rem]">
                    <AnalyticsStaffFilter
                        t={a}
                        staff={staff}
                        selectedLogin={selectedLogin}
                        onSelect={onStaffChange}
                        loading={staffLoading}
                    />
                </div>
            </div>
        </div>
    )
}

function ScopedBanner({
    a,
    name,
    onClear,
}: {
    a: AnalyticsTranslations
    name: string
    onClear: () => void
}) {
    return (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/5 px-4 py-2 text-sm">
            <span className="text-zinc-700 dark:text-zinc-200">{a.scopedBanner.replace("{name}", name)}</span>
            <button
                type="button"
                onClick={onClear}
                className="text-xs font-semibold text-rose-600 hover:underline dark:text-rose-300"
            >
                {a.clearStaff}
            </button>
        </div>
    )
}

function Dashboard({
    a,
    summary,
    fromDate,
    toDate,
    showKitchen,
    showCook,
    showCourier,
    scoped,
    hasDelivered,
}: {
    a: AnalyticsTranslations
    summary: ShopAnalyticsSummary
    fromDate: string
    toDate: string
    showKitchen: boolean
    showCook: boolean
    showCourier: boolean
    scoped: boolean
    hasDelivered: boolean
}) {
    const chartDayData = useMemo(
        () => fillDayBuckets(fromDate, toDate, summary.revenueByDay),
        [fromDate, toDate, summary.revenueByDay],
    )
    const prepChartDayData = useMemo(
        () => fillDayBuckets(fromDate, toDate, summary.prepTimeByDay ?? []),
        [fromDate, toDate, summary.prepTimeByDay],
    )
    const deliveryChartDayData = useMemo(
        () => fillDayBuckets(fromDate, toDate, summary.deliveryTimeByDay ?? []),
        [fromDate, toDate, summary.deliveryTimeByDay],
    )
    const acceptanceChartDayData = useMemo(
        () => fillDayBuckets(fromDate, toDate, summary.acceptanceTimeByDay ?? []),
        [fromDate, toDate, summary.acceptanceTimeByDay],
    )
    const avgOrder = summary.deliveredOrdersCount > 0
        ? formatCzk(Math.round(summary.totalRevenueCents / summary.deliveredOrdersCount))
        : "—"

    const courierOnlyScope = scoped && showCourier && !showKitchen && !showCook
    const cookOnlyScope = scoped && showCook && !showKitchen && !showCourier
    const venueOnlyScope = scoped && showKitchen && !showCook && !showCourier
    const roleSectionCount = Number(showKitchen) + Number(showCook) + Number(showCourier)
    const transitions: TransitionDef[] = [
        { id: "new-prep", label: a.transitionNewToPreparing, seconds: summary.avgSecondsNewToPreparing, samples: summary.samplesNewToPreparing },
        { id: "prep-ready", label: a.transitionPreparingToReady, seconds: summary.avgSecondsPreparingToReady, samples: summary.samplesPreparingToReady },
        { id: "ready-out", label: a.transitionReadyToOut, seconds: summary.avgSecondsReadyToOut, samples: summary.samplesReadyToOut },
        { id: "out-del", label: a.transitionOutToDelivered, seconds: summary.avgSecondsOutToDelivered, samples: summary.samplesOutToDelivered },
    ]

    const avgAddonsPerOrder =
        summary.ordersAcceptedCount > 0
            ? (summary.postCreationAddonsCount / summary.ordersAcceptedCount).toFixed(1)
            : "—"

    return (
        <>
            {!hasDelivered ? (
                <div className="rounded-2xl border border-black/5 bg-black/[0.02] px-4 py-3 text-sm text-zinc-600 dark:border-white/5 dark:bg-white/[0.03] dark:text-zinc-300">
                    <p className="font-semibold text-zinc-700 dark:text-zinc-200">{a.noData}</p>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{a.noDataHint}</p>
                </div>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <AnalyticsStatCard
                    label={cookOnlyScope ? a.preparedDishesRevenueCard : a.revenueCard}
                    value={formatCzk(summary.totalRevenueCents)}
                    accent="revenue"
                    icon={<Banknote className="h-5 w-5" />}
                />
                <AnalyticsStatCard
                    label={cookOnlyScope ? a.preparedOrdersCard : a.deliveredOrdersCard}
                    value={String(cookOnlyScope ? summary.ordersMarkedReadyCount : summary.deliveredOrdersCount)}
                    accent="count"
                    icon={<ShoppingBag className="h-5 w-5" />}
                />
                <AnalyticsStatCard
                    label={a.avgOrderValueCard}
                    value={avgOrder}
                    accent="neutral"
                    icon={<TrendingUp className="h-5 w-5" />}
                />
                <AnalyticsStatCard
                    label={a.cancelledOrdersCard}
                    value={String(summary.cancelledOrdersCount ?? 0)}
                    accent="danger"
                    icon={<Ban className="h-5 w-5" />}
                />
            </div>

            {scoped && roleSectionCount > 0 ? (
                <div className={roleSectionCount > 1 ? "grid gap-3 lg:grid-cols-2" : ""}>
                    {showKitchen ? (
                        <RoleSection
                            heading={a.kitchenHeading}
                            hint={a.kitchenHint}
                            icon={<Receipt className="h-5 w-5" />}
                            accent="kitchen"
                        >
                            <RoleMetric label={a.ordersAccepted} value={String(summary.ordersAcceptedCount)} icon={<PackageCheck className="h-4 w-4" />} />
                            <RoleMetric label={a.avgAddonsPerOrder} value={avgAddonsPerOrder} icon={<PackageCheck className="h-4 w-4" />} />
                            <RoleMetric
                                label={a.avgAcceptanceTimeLabel}
                                value={formatDurationSeconds(summary.avgSecondsNewToPreparing, a)}
                                icon={<Timer className="h-4 w-4" />}
                            />
                            <RoleMetric label={a.colCancelled} value={String(summary.ordersCancelledCount ?? 0)} icon={<Ban className="h-4 w-4" />} />
                        </RoleSection>
                    ) : null}
                    {showCook ? (
                        <RoleSection
                            heading={a.cookHeading}
                            hint={a.cookHint}
                            icon={<ChefHat className="h-5 w-5" />}
                            accent="cook"
                        >
                            <RoleMetric label={a.ordersAccepted} value={String(summary.ordersAcceptedCount)} icon={<PackageCheck className="h-4 w-4" />} />
                            <RoleMetric label={a.ordersMarkedReady} value={String(summary.ordersMarkedReadyCount)} icon={<ChefHat className="h-4 w-4" />} />
                            <RoleMetric
                                label={a.avgPrepTimeLabel}
                                value={formatDurationSeconds(summary.avgSecondsPreparingToReady, a)}
                                icon={<Timer className="h-4 w-4" />}
                            />
                            <RoleMetric label={a.colCancelled} value={String(summary.ordersCancelledCount ?? 0)} icon={<Ban className="h-4 w-4" />} />
                        </RoleSection>
                    ) : null}
                    {showCourier ? (
                        <RoleSection
                            heading={a.courierHeading}
                            hint={a.courierHint}
                            icon={<Bike className="h-5 w-5" />}
                            accent="courier"
                        >
                            <RoleMetric label={a.ordersAssigned} value={String(summary.ordersAssignedCount)} icon={<PackageCheck className="h-4 w-4" />} />
                            <RoleMetric label={a.ordersDelivered} value={String(summary.ordersDeliveredByCourierCount)} icon={<Bike className="h-4 w-4" />} />
                            <RoleMetric label={a.deliveredRevenue} value={formatCzk(summary.deliveredRevenueCents)} icon={<Banknote className="h-4 w-4" />} />
                            <RoleMetric
                                label={a.avgDeliveryTimeLabel}
                                value={formatDurationSeconds(summary.avgSecondsOutToDelivered, a)}
                                icon={<Timer className="h-4 w-4" />}
                            />
                        </RoleSection>
                    ) : null}
                </div>
            ) : null}

            <div className={`grid gap-3 ${scoped && (courierOnlyScope || cookOnlyScope || venueOnlyScope) ? "lg:grid-cols-2" : ""}`}>
                {courierOnlyScope ? (
                    <AnalyticsDeliveryTimeChart
                        t={a}
                        data={deliveryChartDayData}
                        hasData={hasDelivered}
                        title={a.courierAvgDeliveryByDayHeading}
                    />
                ) : null}
                {cookOnlyScope ? (
                    <AnalyticsDeliveryTimeChart
                        t={a}
                        data={prepChartDayData}
                        hasData={hasDelivered}
                        title={a.cookAvgPrepByDayHeading}
                    />
                ) : null}
                {venueOnlyScope ? (
                    <AnalyticsDeliveryTimeChart
                        t={a}
                        data={acceptanceChartDayData}
                        hasData={hasDelivered}
                        title={a.venueAvgProcessingByDayHeading}
                    />
                ) : null}
                <AnalyticsChannelDayChart
                    t={a}
                    data={chartDayData}
                    hasData={hasDelivered}
                    title={
                        cookOnlyScope
                            ? a.cookPreparedValueByDayHeading
                            : courierOnlyScope
                              ? a.courierDeliveredValueByDayHeading
                              : venueOnlyScope
                                ? a.venueProcessedValueByDayHeading
                                : a.revenueByDayHeading
                    }
                    gradientId={
                        cookOnlyScope
                            ? "cookRevGrad"
                            : venueOnlyScope
                              ? "venueRevGrad"
                              : courierOnlyScope
                                ? "courierRevGrad"
                                : "globalRevGrad"
                    }
                />
            </div>

            {scoped ? null : summary.websiteOrders && summary.venueQuickOrders ? (
                <div className="grid gap-3 lg:grid-cols-2">
                    <AnalyticsOrderChannelPanel
                        t={a}
                        fromDate={fromDate}
                        toDate={toDate}
                        channel={summary.websiteOrders}
                        heading={a.websiteOrdersHeading}
                        hint={a.websiteOrdersHint}
                        icon={<Globe className="h-5 w-5" />}
                        accent="sky"
                    />
                    <AnalyticsOrderChannelPanel
                        t={a}
                        fromDate={fromDate}
                        toDate={toDate}
                        channel={summary.venueQuickOrders}
                        heading={a.venueQuickOrdersHeading}
                        hint={a.venueQuickOrdersHint}
                        icon={<Receipt className="h-5 w-5" />}
                        accent="violet"
                    />
                </div>
            ) : null}

            {scoped ? null : (
                <div className="grid gap-3 lg:grid-cols-2">
                    <AnalyticsTransitions t={a} transitions={transitions} />
                    {summary.staffLeaderboard.length > 0 ? (
                        <AnalyticsLeaderboard t={a} rows={summary.staffLeaderboard} />
                    ) : null}
                </div>
            )}
        </>
    )
}

function RoleSection({
    heading,
    hint,
    icon,
    accent,
    children,
}: {
    heading: string
    hint: string
    icon: React.ReactNode
    accent: "kitchen" | "cook" | "courier"
    children: React.ReactNode
}) {
    const accentClass =
        accent === "kitchen"
            ? "bg-amber-500/15 text-amber-600 dark:text-amber-300"
            : accent === "cook"
              ? "bg-orange-500/15 text-orange-600 dark:text-orange-300"
              : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"

    return (
        <div className="glass no-glass-hover rounded-2xl p-4 sm:p-5">
            <div className="flex items-center gap-2">
                <span className={clsx("flex h-9 w-9 items-center justify-center rounded-xl", accentClass)}>
                    {icon}
                </span>
                <div>
                    <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{heading}</h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{hint}</p>
                </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">{children}</div>
        </div>
    )
}

function RoleMetric({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
    return (
        <div className="rounded-xl border border-black/5 bg-black/[0.02] p-3 dark:border-white/5 dark:bg-white/[0.03]">
            <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                {icon}
                {label}
            </div>
            <p className="mt-1 text-xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">{value}</p>
        </div>
    )
}
