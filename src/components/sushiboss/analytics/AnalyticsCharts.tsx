"use client"

import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts"
import type { ShopAnalyticsDayBucket } from "@/lib/sushiboss/shopAnalytics"
import { formatDurationSeconds } from "@/lib/sushiboss/shopAnalytics"
import type { AnalyticsTranslations } from "@/lib/i18n/types"

const ROSE = "#f43f5e"
const EMERALD = "#10b981"

const GRID_STROKE = "rgba(120,120,120,0.18)"
const AXIS_STROKE = "rgba(140,140,140,0.65)"

/** Formats a value already expressed in whole Kč (not cents) with a "Kč" suffix. */
function formatCzkWhole(value: number): string {
    return Math.round(value).toLocaleString("cs-CZ") + " Kč"
}

function ChartCard({
    title,
    children,
    embedded = false,
}: {
    title: string
    children: React.ReactNode
    embedded?: boolean
}) {
    if (embedded) {
        return (
            <div className="min-w-0">
                <h3 className="mb-3 text-sm font-semibold text-zinc-800 dark:text-zinc-200">{title}</h3>
                <div className="h-52 w-full min-w-0 overflow-hidden sm:h-56">{children}</div>
            </div>
        )
    }
    return (
        <div className="glass no-glass-hover rounded-2xl p-4 sm:p-5">
            <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-100">{title}</h2>
            <div className="h-64 w-full sm:h-72">{children}</div>
        </div>
    )
}

function ChartEmpty({ label }: { label: string }) {
    return (
        <div className="flex h-full w-full items-center justify-center rounded-xl border border-dashed border-black/10 text-sm text-zinc-400 dark:border-white/10">
            {label}
        </div>
    )
}

function ChartTooltip({ active, payload, label, mode, t }: {
    active?: boolean
    payload?: Array<{ value: number; name: string }>
    label?: string
    mode: "revenue" | "orders"
    t: AnalyticsTranslations
}) {
    if (!active || !payload || payload.length === 0) return null
    const value = payload[0].value
    const formatted = mode === "revenue" ? formatCzkWhole(value) : String(value)
    return (
        <div className="rounded-lg border border-black/10 bg-white/90 px-3 py-2 text-xs shadow-lg backdrop-blur dark:border-white/10 dark:bg-zinc-900/90">
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">{label}</p>
            <p className="mt-1 tabular-nums text-zinc-700 dark:text-zinc-300">
                {mode === "revenue" ? t.revenueAxisLabel : t.ordersAxisLabel}: {formatted}
            </p>
        </div>
    )
}

function ChannelDayTooltip({
    active,
    payload,
    label,
    t,
}: {
    active?: boolean
    payload?: Array<{ payload: { revenue: number; orders: number } }>
    label?: string
    t: AnalyticsTranslations
}) {
    if (!active || !payload || payload.length === 0) return null
    const point = payload[0].payload
    return (
        <div className="rounded-lg border border-black/10 bg-white/90 px-3 py-2 text-xs shadow-lg backdrop-blur dark:border-white/10 dark:bg-zinc-900/90">
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">{label}</p>
            <p className="mt-1 tabular-nums text-zinc-700 dark:text-zinc-300">
                {t.channelTotalRevenue}: {formatCzkWhole(point.revenue)}
            </p>
            <p className="mt-0.5 tabular-nums text-zinc-700 dark:text-zinc-300">
                {t.ordersAxisLabel}: {point.orders}
            </p>
        </div>
    )
}

function DeliveryTimeTooltip({
    active,
    payload,
    label,
    t,
}: {
    active?: boolean
    payload?: Array<{ payload: { avgSeconds: number | null; orders: number } }>
    label?: string
    t: AnalyticsTranslations
}) {
    if (!active || !payload || payload.length === 0) return null
    const point = payload[0].payload
    if (point.orders <= 0 && point.avgSeconds == null) return null
    return (
        <div className="rounded-lg border border-black/10 bg-white/90 px-3 py-2 text-xs shadow-lg backdrop-blur dark:border-white/10 dark:bg-zinc-900/90">
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">{label}</p>
            <p className="mt-1 tabular-nums text-zinc-700 dark:text-zinc-300">
                {formatDurationSeconds(point.avgSeconds, t)} · {t.ordersAxisLabel.toLowerCase()}: {point.orders}
            </p>
        </div>
    )
}

export function AnalyticsRevenueChart({
    t,
    data,
    hasData = true,
    title,
}: {
    t: AnalyticsTranslations
    data: ShopAnalyticsDayBucket[]
    hasData?: boolean
    title?: string
}) {
    const heading = title ?? t.revenueByDayHeading
    if (!hasData || data.length === 0) {
        return (
            <ChartCard title={heading}>
                <ChartEmpty label={t.noData} />
            </ChartCard>
        )
    }
    const chartData = data.map((d) => ({ day: d.day, revenue: Math.round(d.revenueCents / 100) }))
    return (
        <ChartCard title={heading}>
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                        <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={ROSE} stopOpacity={0.45} />
                            <stop offset="100%" stopColor={ROSE} stopOpacity={0.02} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid stroke={GRID_STROKE} vertical={false} />
                    <XAxis dataKey="day" hide />
                    <YAxis stroke={AXIS_STROKE} fontSize={11} tickLine={false} axisLine={false} width={48} />
                    <Tooltip content={<ChartTooltip mode="revenue" t={t} />} />
                    <Area type="monotone" dataKey="revenue" stroke={ROSE} strokeWidth={2} fill="url(#revGrad)" />
                </AreaChart>
            </ResponsiveContainer>
        </ChartCard>
    )
}

function formatAxisDurationSeconds(sec: number): string {
    if (!Number.isFinite(sec) || sec <= 0) return "0"
    const s = Math.round(sec)
    if (s < 60) return `${s}s`
    const m = Math.floor(s / 60)
    const rem = s % 60
    if (m < 60) return rem === 0 ? `${m}m` : `${m}m${String(rem).padStart(2, "0")}`
    const h = Math.floor(m / 60)
    const mh = m % 60
    return mh > 0 ? `${h}h${mh}` : `${h}h`
}

function durationYAxisTicks(maxSeconds: number): number[] {
    const top = Math.max(maxSeconds, 1)
    if (top <= 90) {
        const step = top <= 30 ? 10 : 20
        const ticks: number[] = []
        for (let v = step; v < top; v += step) ticks.push(v)
        ticks.push(Math.ceil(top))
        return [...new Set(ticks)]
    }
    if (top <= 600) {
        const step = 60
        const ticks: number[] = []
        for (let v = step; v < top; v += step) ticks.push(v)
        ticks.push(Math.ceil(top / step) * step)
        return [...new Set(ticks)]
    }
    const step = 300
    const ticks: number[] = []
    for (let v = step; v < top; v += step) ticks.push(v)
    ticks.push(Math.ceil(top / step) * step)
    return [...new Set(ticks)]
}

export function AnalyticsDeliveryTimeChart({
    t,
    data,
    hasData = true,
    title,
}: {
    t: AnalyticsTranslations
    data: ShopAnalyticsDayBucket[]
    hasData?: boolean
    title?: string
}) {
    const heading = title ?? t.courierAvgDeliveryByDayHeading
    const hasSamples = data.some((d) => d.avgSeconds != null && d.ordersCount > 0)
    if (!hasData || !hasSamples) {
        return (
            <ChartCard title={heading}>
                <ChartEmpty label={t.noData} />
            </ChartCard>
        )
    }
    // undefined (not null/0) for empty days: Recharts Area closes to y=0 and fakes a drop.
    const chartData = data.map((d) => {
        const hasPoint = d.avgSeconds != null && d.ordersCount > 0
        return {
            day: d.day,
            seconds: hasPoint ? d.avgSeconds! : undefined,
            avgSeconds: hasPoint ? d.avgSeconds! : null,
            orders: d.ordersCount,
        }
    })
    const maxSeconds = Math.max(
        0,
        ...chartData.map((d) => (typeof d.seconds === "number" ? d.seconds : 0)),
    )
    const yMax = Math.max(maxSeconds * 1.1, maxSeconds < 60 ? 30 : 60)
    const ticks = durationYAxisTicks(yMax)
    return (
        <ChartCard title={heading}>
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke={GRID_STROKE} vertical={false} />
                    <XAxis dataKey="day" hide />
                    <YAxis
                        stroke={AXIS_STROKE}
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        width={52}
                        domain={[0, ticks[ticks.length - 1] ?? yMax]}
                        ticks={ticks}
                        allowDecimals={false}
                        tickFormatter={formatAxisDurationSeconds}
                    />
                    <Tooltip content={<DeliveryTimeTooltip t={t} />} />
                    <Line
                        type="monotone"
                        dataKey="seconds"
                        stroke={ROSE}
                        strokeWidth={2}
                        dot={{ r: 3, fill: ROSE, strokeWidth: 0 }}
                        connectNulls={true}
                        isAnimationActive={false}
                    />
                </LineChart>
            </ResponsiveContainer>
        </ChartCard>
    )
}

export function AnalyticsChannelDayChart({
    t,
    data,
    hasData = true,
    title,
    embedded = false,
    gradientId = "channelRevGrad",
}: {
    t: AnalyticsTranslations
    data: ShopAnalyticsDayBucket[]
    hasData?: boolean
    title?: string
    embedded?: boolean
    gradientId?: string
}) {
    const heading = title ?? t.ordersByDayHeading
    if (!hasData || data.length === 0) {
        return (
            <ChartCard title={heading} embedded={embedded}>
                <ChartEmpty label={t.noData} />
            </ChartCard>
        )
    }
    const chartData = data.map((d) => ({
        day: d.day,
        revenue: Math.round(d.revenueCents / 100),
        orders: d.ordersCount,
    }))
    return (
        <ChartCard title={heading} embedded={embedded}>
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={ROSE} stopOpacity={0.45} />
                            <stop offset="100%" stopColor={ROSE} stopOpacity={0.02} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid stroke={GRID_STROKE} vertical={false} />
                    <XAxis dataKey="day" hide />
                    <YAxis stroke={AXIS_STROKE} fontSize={11} tickLine={false} axisLine={false} width={48} />
                    <Tooltip content={<ChannelDayTooltip t={t} />} />
                    <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke={ROSE}
                        strokeWidth={2}
                        fill={`url(#${gradientId})`}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </ChartCard>
    )
}

export function AnalyticsOrdersChart({
    t,
    data,
    hasData = true,
    title,
    embedded = false,
}: {
    t: AnalyticsTranslations
    data: ShopAnalyticsDayBucket[]
    hasData?: boolean
    title?: string
    embedded?: boolean
}) {
    const heading = title ?? t.ordersByDayHeading
    if (!hasData || data.length === 0) {
        return (
            <ChartCard title={heading} embedded={embedded}>
                <ChartEmpty label={t.noData} />
            </ChartCard>
        )
    }
    const chartData = data.map((d) => ({ day: d.day, orders: d.ordersCount }))
    return (
        <ChartCard title={heading} embedded={embedded}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke={GRID_STROKE} vertical={false} />
                    <XAxis dataKey="day" hide />
                    <YAxis stroke={AXIS_STROKE} fontSize={11} tickLine={false} axisLine={false} width={36} allowDecimals={false} />
                    <Tooltip content={<ChartTooltip mode="orders" t={t} />} cursor={{ fill: "rgba(120,120,120,0.08)" }} />
                    <Bar dataKey="orders" fill={EMERALD} radius={[4, 4, 0, 0]} maxBarSize={36} />
                </BarChart>
            </ResponsiveContainer>
        </ChartCard>
    )
}
