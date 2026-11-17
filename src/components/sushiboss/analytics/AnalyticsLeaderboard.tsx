"use client"

import { useState } from "react"
import { Trophy } from "lucide-react"
import type { AnalyticsTranslations } from "@/lib/i18n/types"
import {
    formatDurationSeconds,
    primaryStaffRole,
    staffMetricDisplayName,
    type ShopAnalyticsStaffMetric,
    type StaffRole,
} from "@/lib/sushiboss/shopAnalytics"
import { RoleBadge } from "./AnalyticsStaffFilter"

const MEDAL_CLASS = [
    "bg-amber-500/20 text-amber-600 dark:text-amber-300",
    "bg-zinc-400/20 text-zinc-500 dark:text-zinc-300",
    "bg-orange-700/20 text-orange-700 dark:text-orange-300",
]

type RoleGroup = "VENUE" | "KITCHEN" | "COURIER"

const ROLE_GROUP_OPTIONS: RoleGroup[] = ["VENUE", "KITCHEN", "COURIER"]

function RankCell({ idx }: { idx: number }) {
    if (idx < 3) {
        return (
            <span
                className={
                    "flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold " +
                    MEDAL_CLASS[idx]
                }
            >
                {idx + 1}
            </span>
        )
    }
    return <span className="w-5 text-center text-xs text-zinc-400">{idx + 1}</span>
}

function isRoleGroup(r: ShopAnalyticsStaffMetric, group: RoleGroup): boolean {
    const role = primaryStaffRole(r.roles)
    if (group === "VENUE") {
        return role === "VENUE" || role === "ADMIN" || role === "SUPERADMIN"
    }
    return role === group
}

function sortRows(rows: ShopAnalyticsStaffMetric[], roleGroup: RoleGroup): ShopAnalyticsStaffMetric[] {
    const copy = [...rows]
    if (roleGroup === "COURIER") {
        return copy.sort(
            (a, b) =>
                b.ordersDeliveredCount - a.ordersDeliveredCount ||
                b.deliveredRevenueCents - a.deliveredRevenueCents,
        )
    }
    return copy.sort(
        (a, b) =>
            b.ordersAcceptedCount + b.ordersMarkedReadyCount -
            (a.ordersAcceptedCount + a.ordersMarkedReadyCount),
    )
}

function groupLabel(t: AnalyticsTranslations, g: RoleGroup): string {
    if (g === "VENUE") return t.leaderboardVenueSection
    if (g === "KITCHEN") return t.leaderboardKitchenSection
    return t.leaderboardCourierSection
}

export function AnalyticsLeaderboard({
    t,
    rows,
}: {
    t: AnalyticsTranslations
    rows: ShopAnalyticsStaffMetric[]
}) {
    const [roleGroup, setRoleGroup] = useState<RoleGroup | null>(null)

    if (rows.length === 0) {
        return null
    }

    const visibleRows = roleGroup
        ? sortRows(rows.filter((r) => isRoleGroup(r, roleGroup)), roleGroup)
        : []

    return (
        <div className="glass no-glass-hover rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-amber-500" />
                    <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                        {t.leaderboardHeading}
                    </h2>
                </div>
                <div className="relative">
                    <select
                        value={roleGroup ?? ""}
                        onChange={(e) => setRoleGroup((e.target.value || null) as RoleGroup | null)}
                        className="h-9 appearance-none rounded-xl border border-black/10 bg-transparent pl-3 pr-9 text-sm text-zinc-900 transition focus:border-rose-500/50 focus:outline-none dark:border-white/10 dark:text-zinc-100"
                    >
                        <option value="" className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100">
                            {t.leaderboardCategoryLabel}
                        </option>
                        {ROLE_GROUP_OPTIONS.map((g) => (
                            <option key={g} value={g} className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100">
                                {groupLabel(t, g)}
                            </option>
                        ))}
                    </select>
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400">▾</span>
                </div>
            </div>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{t.leaderboardHint}</p>

            {roleGroup === null ? (
                <div className="mt-6 rounded-xl border border-dashed border-black/10 px-4 py-8 text-center text-sm text-zinc-500 dark:border-white/10 dark:text-zinc-400">
                    {t.leaderboardPickCategoryHint}
                </div>
            ) : (
                <LeaderboardTable t={t} rows={visibleRows} roleGroup={roleGroup} />
            )}
        </div>
    )
}

function LeaderboardTable({
    t,
    rows,
    roleGroup,
}: {
    t: AnalyticsTranslations
    rows: ShopAnalyticsStaffMetric[]
    roleGroup: RoleGroup
}) {
    return (
        <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
                <thead>
                    <tr className="border-b border-black/10 text-left text-xs uppercase tracking-wide text-zinc-500 dark:border-white/10">
                        <th className="py-2 pr-3 font-semibold">{t.colName}</th>
                        <th className="py-2 px-3 font-semibold">{t.colRole}</th>
                        {roleGroup === "COURIER" ? (
                            <>
                                <th className="py-2 px-3 text-right font-semibold">{t.colAssigned}</th>
                                <th className="py-2 px-3 text-right font-semibold">{t.colDelivered}</th>
                                <th className="py-2 px-3 text-right font-semibold">{t.colCancelled}</th>
                                <th className="py-2 pl-3 text-right font-semibold">{t.colAvgDelivery}</th>
                            </>
                        ) : roleGroup === "KITCHEN" ? (
                            <>
                                <th className="py-2 px-3 text-right font-semibold">{t.colAccepted}</th>
                                <th className="py-2 px-3 text-right font-semibold">{t.colReady}</th>
                                <th className="py-2 px-3 text-right font-semibold">{t.colCancelled}</th>
                                <th className="py-2 pl-3 text-right font-semibold">{t.colAvgPrep}</th>
                            </>
                        ) : (
                            <>
                                <th className="py-2 px-3 text-right font-semibold">{t.colAccepted}</th>
                                <th className="py-2 px-3 text-right font-semibold">{t.colReady}</th>
                                <th className="py-2 px-3 text-right font-semibold">{t.colCancelled}</th>
                                <th className="py-2 pl-3 text-right font-semibold">{t.colPostCreationAddons}</th>
                            </>
                        )}
                    </tr>
                </thead>
                <tbody>
                    {rows.length === 0 ? (
                        <tr>
                            <td colSpan={6} className="py-6 text-center text-xs text-zinc-500">
                                {t.noData}
                            </td>
                        </tr>
                    ) : (
                        rows.map((r, idx) => {
                            const role = primaryStaffRole(r.roles)
                            return (
                                <tr
                                    key={r.login}
                                    className="border-b border-black/5 last:border-b-0 hover:bg-black/[0.02] dark:border-white/5 dark:hover:bg-white/[0.03]"
                                >
                                    <td className="py-2 pr-3">
                                        <span className="flex items-center gap-2">
                                            <RankCell idx={idx} />
                                            <span className="font-medium text-zinc-800 dark:text-zinc-100">
                                                {staffMetricDisplayName(r)}
                                            </span>
                                        </span>
                                    </td>
                                    <td className="py-2 px-3">
                                        {role ? <RoleBadge role={role as StaffRole} t={t} /> : "—"}
                                    </td>
                                    {roleGroup === "COURIER" ? (
                                        <>
                                            <td className="py-2 px-3 text-right tabular-nums text-zinc-700 dark:text-zinc-200">
                                                {r.ordersAssignedCount || "—"}
                                            </td>
                                            <td className="py-2 px-3 text-right font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
                                                {r.ordersDeliveredCount || "—"}
                                            </td>
                                            <td className="py-2 px-3 text-right tabular-nums text-rose-600 dark:text-rose-300">
                                                {r.ordersCancelledCount || "—"}
                                            </td>
                                            <td className="py-2 pl-3 text-right tabular-nums text-zinc-700 dark:text-zinc-200">
                                                {formatDurationSeconds(r.avgSecondsOutToDelivered, t)}
                                            </td>
                                        </>
                                    ) : roleGroup === "KITCHEN" ? (
                                        <>
                                            <td className="py-2 px-3 text-right tabular-nums text-zinc-700 dark:text-zinc-200">
                                                {r.ordersAcceptedCount || "—"}
                                            </td>
                                            <td className="py-2 px-3 text-right tabular-nums text-zinc-700 dark:text-zinc-200">
                                                {r.ordersMarkedReadyCount || "—"}
                                            </td>
                                            <td className="py-2 px-3 text-right tabular-nums text-rose-600 dark:text-rose-300">
                                                {r.ordersCancelledCount || "—"}
                                            </td>
                                            <td className="py-2 pl-3 text-right tabular-nums text-zinc-700 dark:text-zinc-200">
                                                {formatDurationSeconds(r.avgSecondsPreparingToReady, t)}
                                            </td>
                                        </>
                                    ) : (
                                        <>
                                            <td className="py-2 px-3 text-right tabular-nums text-zinc-700 dark:text-zinc-200">
                                                {r.ordersAcceptedCount || "—"}
                                            </td>
                                            <td className="py-2 px-3 text-right tabular-nums text-zinc-700 dark:text-zinc-200">
                                                {r.ordersMarkedReadyCount || "—"}
                                            </td>
                                            <td className="py-2 px-3 text-right tabular-nums text-rose-600 dark:text-rose-300">
                                                {r.ordersCancelledCount || "—"}
                                            </td>
                                            <td className="py-2 pl-3 text-right tabular-nums text-zinc-700 dark:text-zinc-200">
                                                {r.postCreationAddonsCount || "—"}
                                            </td>
                                        </>
                                    )}
                                </tr>
                            )
                        })
                    )}
                </tbody>
            </table>
        </div>
    )
}
