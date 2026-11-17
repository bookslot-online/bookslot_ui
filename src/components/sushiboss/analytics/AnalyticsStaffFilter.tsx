"use client"

import clsx from "clsx"
import { UserRound } from "lucide-react"
import type { ShopAnalyticsStaff, StaffRole } from "@/lib/sushiboss/shopAnalytics"
import type { AnalyticsTranslations } from "@/lib/i18n/types"

const ROLE_LABEL_KEY: Record<StaffRole, keyof AnalyticsTranslations> = {
    VENUE: "roleVenue",
    COURIER: "roleCourier",
    KITCHEN: "roleKitchen",
    ADMIN: "roleAdmin",
    SUPERADMIN: "roleSuperadmin",
    ANALYST: "roleAnalyst",
    MODERATOR: "roleAnalyst",
    USER: "roleAnalyst",
}

const ROLE_BADGE_CLASS: Record<StaffRole, string> = {
    VENUE: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    COURIER: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    KITCHEN: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
    ADMIN: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
    SUPERADMIN: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    ANALYST: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300",
    MODERATOR: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300",
    USER: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300",
}

/** Operational roles shown in the dropdown, ordered by display priority. */
const DISPLAY_ROLE_PRIORITY: StaffRole[] = ["COURIER", "VENUE", "KITCHEN", "ADMIN", "SUPERADMIN"]

function RoleBadge({ role, t }: { role: StaffRole; t: AnalyticsTranslations }) {
    const label = t[ROLE_LABEL_KEY[role]] ?? role
    return (
        <span className={clsx("rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide", ROLE_BADGE_CLASS[role])}>
            {label}
        </span>
    )
}

/** Returns the staff display name with their primary operational role in parentheses. */
function staffOptionLabel(s: ShopAnalyticsStaff, t: AnalyticsTranslations): string {
    const full = `${s.firstName ?? ""} ${s.lastName ?? ""}`.trim()
    const role = DISPLAY_ROLE_PRIORITY.find((r) => s.roles.includes(r)) ?? null
    const roleLabel = role ? t[ROLE_LABEL_KEY[role]] : null
    if (!full) return roleLabel ?? s.login
    if (!roleLabel) return full
    return `${full} - ${roleLabel}`
}

export function AnalyticsStaffFilter({
    t,
    staff,
    selectedLogin,
    onSelect,
    loading,
}: {
    t: AnalyticsTranslations
    staff: ShopAnalyticsStaff[]
    selectedLogin: string | null
    onSelect: (login: string | null) => void
    loading?: boolean
}) {
    const selected = staff.find((s) => s.login === selectedLogin) ?? null

    return (
        <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                <UserRound className="h-4 w-4" />
                {t.staffFilterLabel}
            </label>
            <div className="relative">
                <select
                    value={selectedLogin ?? ""}
                    onChange={(e) => onSelect(e.target.value || null)}
                    disabled={loading}
                    className="h-11 w-full appearance-none rounded-xl border border-black/10 bg-transparent pl-3 pr-10 text-sm text-zinc-900 transition focus:border-rose-500/50 focus:outline-none disabled:opacity-50 dark:border-white/10 dark:text-zinc-100"
                >
                    <option value="" className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100">
                        {t.staffAll}
                    </option>
                    {staff.map((s) => (
                        <option key={s.login} value={s.login} className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100">
                            {staffOptionLabel(s, t)}
                        </option>
                    ))}
                </select>
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400">
                    ▾
                </span>
            </div>
            {!selected && staff.length === 0 && !loading ? (
                <p className="text-xs text-zinc-500">{t.staffPlaceholder}</p>
            ) : null}
        </div>
    )
}

export { RoleBadge, ROLE_LABEL_KEY, ROLE_BADGE_CLASS, staffOptionLabel }
