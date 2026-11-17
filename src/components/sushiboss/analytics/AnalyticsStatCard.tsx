"use client"

import clsx from "clsx"
import type { ReactNode } from "react"

type Accent = "revenue" | "count" | "neutral" | "kitchen" | "courier" | "danger"

const ACCENT_CLASSES: Record<Accent, string> = {
    revenue: "from-rose-500/15 to-amber-500/10 text-rose-600 dark:text-rose-300",
    count: "from-sky-500/15 to-emerald-500/10 text-sky-600 dark:text-sky-300",
    neutral: "from-zinc-500/10 to-zinc-400/5 text-zinc-700 dark:text-zinc-200",
    kitchen: "from-amber-500/15 to-orange-500/10 text-amber-600 dark:text-amber-300",
    courier: "from-emerald-500/15 to-teal-500/10 text-emerald-600 dark:text-emerald-300",
    danger: "from-rose-500/15 to-rose-500/5 text-rose-600 dark:text-rose-300",
}

const ACCENT_ICON: Record<Accent, string> = {
    revenue: "bg-rose-500/15 text-rose-600 dark:text-rose-300",
    count: "bg-sky-500/15 text-sky-600 dark:text-sky-300",
    neutral: "bg-zinc-500/15 text-zinc-600 dark:text-zinc-300",
    kitchen: "bg-amber-500/15 text-amber-600 dark:text-amber-300",
    courier: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
    danger: "bg-rose-500/15 text-rose-600 dark:text-rose-300",
}

export function AnalyticsStatCard({
    label,
    value,
    hint,
    accent = "neutral",
    icon,
}: {
    label: string
    value: string
    hint?: string
    accent?: Accent
    icon?: ReactNode
}) {
    return (
        <div className="glass no-glass-hover group relative overflow-hidden rounded-2xl p-4 sm:p-5">
            <div
                className={clsx(
                    "pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br opacity-60 blur-2xl transition-opacity group-hover:opacity-90",
                    ACCENT_CLASSES[accent],
                )}
                aria-hidden
            />
            <div className="relative flex items-start justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                    {label}
                </p>
                {icon ? (
                    <span
                        className={clsx(
                            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                            ACCENT_ICON[accent],
                        )}
                    >
                        {icon}
                    </span>
                ) : null}
            </div>
            <p className="relative mt-3 text-2xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50 sm:text-3xl">
                {value}
            </p>
            {hint ? (
                <p className="relative mt-1 text-xs text-zinc-500 dark:text-zinc-400">{hint}</p>
            ) : null}
        </div>
    )
}
