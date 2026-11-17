"use client"

import clsx from "clsx"
import type { AnalyticsTranslations } from "@/lib/i18n/types"
import { formatDurationSeconds } from "@/lib/sushiboss/shopAnalytics"

type TransitionDef = {
    id: string
    label: string
    seconds: number | null
    samples: number
}

const STEP_BAR = ["bg-sky-500", "bg-amber-500", "bg-violet-500", "bg-emerald-500"]

export function AnalyticsTransitions({
    t,
    transitions,
}: {
    t: AnalyticsTranslations
    transitions: TransitionDef[]
}) {
    const maxSeconds = transitions.reduce((m, tr) => Math.max(m, tr.seconds ?? 0), 0) || 1
    return (
        <div className="glass no-glass-hover rounded-2xl p-4 sm:p-5">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{t.transitionsHeading}</h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{t.transitionsHint}</p>
            <ul className="mt-4 space-y-3">
                {transitions.map((tr, idx) => {
                    const pct = tr.seconds ? Math.min(100, (tr.seconds / maxSeconds) * 100) : 0
                    return (
                        <li key={tr.id} className="rounded-xl border border-black/5 p-3 dark:border-white/5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
                                    {tr.label}
                                </span>
                                <span className="text-right">
                                    <span className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
                                        {formatDurationSeconds(tr.seconds, t)}
                                    </span>
                                    <span className="ms-2 text-xs text-zinc-500">
                                        {t.samples.replace("{count}", String(tr.samples))}
                                    </span>
                                </span>
                            </div>
                            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-black/5 dark:bg-white/5">
                                <div
                                    className={clsx("h-full rounded-full transition-all", STEP_BAR[idx % STEP_BAR.length])}
                                    style={{ width: `${pct}%` }}
                                />
                            </div>
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}

export type { TransitionDef }
