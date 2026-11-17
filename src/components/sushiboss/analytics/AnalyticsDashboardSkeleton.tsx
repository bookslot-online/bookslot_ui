"use client"

import clsx from "clsx"

function Bone({ className }: { className?: string }) {
    return <div className={clsx("animate-pulse rounded-lg bg-zinc-200/80 dark:bg-white/10", className)} />
}

function StatCardSkeleton() {
    return (
        <div className="glass no-glass-hover rounded-2xl p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
                <Bone className="h-3 w-28" />
                <Bone className="h-9 w-9 shrink-0 rounded-xl" />
            </div>
            <Bone className="mt-4 h-8 w-24 sm:h-9" />
        </div>
    )
}

function RoleMetricSkeleton() {
    return (
        <div className="rounded-xl border border-black/5 bg-black/[0.02] p-3 dark:border-white/5 dark:bg-white/[0.03]">
            <Bone className="h-3 w-full max-w-[9rem]" />
            <Bone className="mt-3 h-7 w-16" />
        </div>
    )
}

function RoleSectionSkeleton({ accent }: { accent: "kitchen" | "cook" | "courier" }) {
    const accentClass =
        accent === "kitchen"
            ? "bg-amber-500/15"
            : accent === "cook"
              ? "bg-orange-500/15"
              : "bg-emerald-500/15"

    return (
        <div className="glass no-glass-hover rounded-2xl p-4 sm:p-5">
            <div className="flex items-center gap-2">
                <Bone className={clsx("h-9 w-9 shrink-0 rounded-xl", accentClass)} />
                <div className="min-w-0 flex-1 space-y-2">
                    <Bone className="h-5 w-36" />
                    <Bone className="h-3 w-full max-w-md" />
                </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
                <RoleMetricSkeleton />
                <RoleMetricSkeleton />
                <RoleMetricSkeleton />
                <RoleMetricSkeleton />
            </div>
        </div>
    )
}

function ChartSkeleton() {
    return (
        <div className="glass no-glass-hover rounded-2xl p-4 sm:p-5">
            <Bone className="h-5 w-40" />
            <Bone className="mt-4 h-64 w-full rounded-xl sm:h-72" />
        </div>
    )
}

function TransitionsSkeleton() {
    return (
        <div className="glass no-glass-hover rounded-2xl p-4 sm:p-5">
            <Bone className="h-5 w-52" />
            <Bone className="mt-2 h-3 w-full max-w-lg" />
            <ul className="mt-4 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                    <li key={i} className="rounded-xl border border-black/5 p-3 dark:border-white/5">
                        <div className="flex items-baseline justify-between gap-2">
                            <Bone className="h-4 w-40" />
                            <Bone className="h-4 w-16" />
                        </div>
                        <Bone className="mt-2 h-2 w-full rounded-full" />
                    </li>
                ))}
            </ul>
        </div>
    )
}

function LeaderboardSkeleton() {
    return (
        <div className="glass no-glass-hover rounded-2xl p-4 sm:p-5">
            <Bone className="h-5 w-44" />
            <Bone className="mt-2 h-3 w-full max-w-sm" />
            <div className="mt-4 space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                    <Bone key={i} className="h-10 w-full" />
                ))}
            </div>
        </div>
    )
}

export function AnalyticsDashboardSkeleton({
    scoped,
    showKitchen,
    showCook,
    showCourier,
}: {
    scoped: boolean
    showKitchen: boolean
    showCook: boolean
    showCourier: boolean
}) {
    const roleSectionCount = Number(showKitchen) + Number(showCook) + Number(showCourier)

    return (
        <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <StatCardSkeleton />
                <StatCardSkeleton />
                <StatCardSkeleton />
                <StatCardSkeleton />
            </div>

            {scoped && roleSectionCount > 0 ? (
                <div className={roleSectionCount > 1 ? "grid gap-3 lg:grid-cols-2" : ""}>
                    {showKitchen ? <RoleSectionSkeleton accent="kitchen" /> : null}
                    {showCook ? <RoleSectionSkeleton accent="cook" /> : null}
                    {showCourier ? <RoleSectionSkeleton accent="courier" /> : null}
                </div>
            ) : null}

            <div className="grid gap-3 lg:grid-cols-2">
                <ChartSkeleton />
                <ChartSkeleton />
            </div>

            {scoped ? null : (
                <div className="grid gap-3 lg:grid-cols-2">
                    <TransitionsSkeleton />
                    <LeaderboardSkeleton />
                </div>
            )}
        </>
    )
}
