"use client"

import { fetchJSON } from "@/lib/api"
import type { AnalyticsTranslations } from "@/lib/i18n/types"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

export type RangePreset = "today" | "7d" | "30d" | "90d"

export type StaffRole =
    | "VENUE"
    | "COURIER"
    | "KITCHEN"
    | "ADMIN"
    | "SUPERADMIN"
    | "ANALYST"
    | "MODERATOR"
    | "USER"

export type ShopAnalyticsStaff = {
    login: string
    firstName: string
    lastName: string
    roles: string[]
}

export type ShopAnalyticsStaffMetric = {
    login: string
    firstName: string | null
    lastName: string | null
    roles: string[]
    ordersAcceptedCount: number
    ordersMarkedReadyCount: number
    ordersAssignedCount: number
    ordersDeliveredCount: number
    deliveredRevenueCents: number
    avgSecondsOutToDelivered: number | null
    avgSecondsPreparingToReady: number | null
    ordersCancelledCount: number
    postCreationAddonsCount: number
}

export type ShopAnalyticsDayBucket = {
    day: string
    revenueCents: number
    ordersCount: number
    avgSeconds?: number | null
}

export type ShopAnalyticsOrderChannel = {
    ordersCreatedCount: number
    totalRevenueCents: number
    cancelledCount: number
    deliveredCount: number
    ordersByDay: ShopAnalyticsDayBucket[]
}

export type ShopAnalyticsSummary = {
    totalRevenueCents: number
    deliveredOrdersCount: number
    cancelledOrdersCount: number
    avgSecondsNewToPreparing: number | null
    samplesNewToPreparing: number
    avgSecondsPreparingToReady: number | null
    samplesPreparingToReady: number
    avgSecondsReadyToOut: number | null
    samplesReadyToOut: number
    avgSecondsOutToDelivered: number | null
    samplesOutToDelivered: number
    revenueByDay: ShopAnalyticsDayBucket[]
    prepTimeByDay?: ShopAnalyticsDayBucket[]
    deliveryTimeByDay?: ShopAnalyticsDayBucket[]
    acceptanceTimeByDay?: ShopAnalyticsDayBucket[]
    staffLogin: string | null
    staffRoles: string[] | null
    ordersAcceptedCount: number
    ordersMarkedReadyCount: number
    ordersAssignedCount: number
    ordersDeliveredByCourierCount: number
    deliveredRevenueCents: number
    ordersCancelledCount: number
    postCreationAddonsCount: number
    staffLeaderboard: ShopAnalyticsStaffMetric[]
    websiteOrders: ShopAnalyticsOrderChannel | null
    venueQuickOrders: ShopAnalyticsOrderChannel | null
}

export function localYMD(d: Date): string {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, "0")
    const day = String(d.getDate()).padStart(2, "0")
    return `${y}-${m}-${day}`
}

export function startOfToday(): Date {
    const x = new Date()
    x.setHours(0, 0, 0, 0)
    return x
}

export function ymdAddDays(ymd: string, deltaDays: number): string {
    const [y, mo, d] = ymd.split("-").map(Number)
    const dt = new Date(y, mo - 1, d)
    dt.setDate(dt.getDate() + deltaDays)
    return localYMD(dt)
}

export function boundsForPreset(preset: RangePreset): { from: string; to: string } {
    const to = localYMD(startOfToday())
    if (preset === "today") {
        return { from: to, to }
    }
    const span = preset === "7d" ? 6 : preset === "30d" ? 29 : 89
    return { from: ymdAddDays(to, -span), to }
}

/** Fills missing days in [from, to] with zero buckets so charts show one point per day. */
export function fillDayBuckets(
    from: string,
    to: string,
    buckets: ShopAnalyticsDayBucket[],
): ShopAnalyticsDayBucket[] {
    const byDay = new Map(buckets.map((b) => [b.day, b]))
    const result: ShopAnalyticsDayBucket[] = []
    let cur = from
    while (cur <= to) {
        result.push(byDay.get(cur) ?? { day: cur, revenueCents: 0, ordersCount: 0, avgSeconds: null })
        cur = ymdAddDays(cur, 1)
    }
    return result
}

const DURATION_PATTERNS = {
    seconds: /\{s\}/g,
    minutes: /\{m\}/g,
    hours: /\{h\}/g,
} as const

/** Localized duration formatter using i18n templates like "{m} min {s} s". */
export function formatDurationSeconds(
    sec: number | null | undefined,
    templates: DurationTemplates,
): string {
    if (sec == null || !Number.isFinite(sec)) return "—"
    const s = Math.max(0, Math.round(sec))
    if (s < 60) return fillDuration(templates.durationSeconds, { s })
    const m = Math.floor(s / 60)
    const r = s % 60
    if (m < 60) {
        return r > 0 ? fillDuration(templates.durationMinutesSeconds, { m, s: r }) : fillDuration(templates.durationMinutes, { m })
    }
    const h = Math.floor(m / 60)
    const mr = m % 60
    return mr > 0 ? fillDuration(templates.durationHoursMinutes, { h, m: mr }) : fillDuration(templates.durationHours, { h })
}

/** Subset of {@link AnalyticsTranslations} carrying the localized duration templates. */
export type DurationTemplates = Pick<
    AnalyticsTranslations,
    "durationSeconds" | "durationMinutes" | "durationMinutesSeconds" | "durationHours" | "durationHoursMinutes"
>

function fillDuration(
    template: string,
    values: { s?: number; m?: number; h?: number },
): string {
    return template
        .replace(DURATION_PATTERNS.seconds, String(values.s ?? 0))
        .replace(DURATION_PATTERNS.minutes, String(values.m ?? 0))
        .replace(DURATION_PATTERNS.hours, String(values.h ?? 0))
}

export function formatCzk(cents: number): string {
    return Math.round(cents / 100).toLocaleString("cs-CZ") + " Kč"
}

export function staffDisplayName(s: { firstName: string; lastName: string; login: string }): string {
    const full = `${s.firstName ?? ""} ${s.lastName ?? ""}`.trim()
    return full ? `${full} (${s.login})` : s.login
}

export function staffMetricDisplayName(m: {
    firstName: string | null
    lastName: string | null
    login: string
}): string {
    const full = `${m.firstName ?? ""} ${m.lastName ?? ""}`.trim()
    return full || m.login
}

/** Primary role badge to show next to a staff member. */
export function primaryStaffRole(roles: string[] | null | undefined): StaffRole | null {
    if (!roles || roles.length === 0) return null
    const priority: StaffRole[] = ["COURIER", "VENUE", "KITCHEN", "ANALYST", "ADMIN", "SUPERADMIN", "MODERATOR", "USER"]
    for (const r of priority) {
        if (roles.includes(r)) return r
    }
    return roles[0] as StaffRole
}

export async function fetchAnalyticsSummary(
    from: string,
    to: string,
    staffLogin: string | null,
): Promise<ShopAnalyticsSummary> {
    const u = new URL(`${API_BASE}/api/v1/shop/analytics/summary`)
    u.searchParams.set("from", from)
    u.searchParams.set("to", to)
    if (staffLogin) {
        u.searchParams.set("staffLogin", staffLogin)
    }
    return fetchJSON<ShopAnalyticsSummary>(u.toString())
}

export async function fetchAnalyticsStaff(): Promise<ShopAnalyticsStaff[]> {
    const u = new URL(`${API_BASE}/api/v1/shop/analytics/staff`)
    return fetchJSON<ShopAnalyticsStaff[]>(u.toString())
}
