/** Placeholder product card — matches `ShopCategoryClient` catalog article layout. */
export function ShopProductCardSkeleton() {
    return (
        <article
            aria-hidden
            className="flex flex-col overflow-hidden rounded-2xl border border-black/12 bg-zinc-100 shadow-md shadow-black/10 dark:border-sushiboss-ash/20 dark:bg-[#0f1612] dark:shadow-black/40"
        >
            <div className="relative aspect-[4/3] w-full animate-pulse bg-zinc-200 ring-1 ring-inset ring-black/5 dark:bg-black/50 dark:ring-white/5" />
            <div className="flex flex-1 flex-col gap-3 border-t border-black/8 bg-zinc-100 p-4 sm:p-5 dark:border-sushiboss-ash/10 dark:bg-[#0f1612]">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-2">
                        <div className="h-5 w-[78%] animate-pulse rounded-md bg-zinc-200 dark:bg-white/10" />
                        <div className="h-4 w-[34%] animate-pulse rounded-md bg-zinc-200/90 dark:bg-white/[0.08]" />
                    </div>
                    <div className="shrink-0 space-y-1.5 text-right">
                        <div className="ml-auto h-4 w-14 animate-pulse rounded bg-zinc-200 dark:bg-white/10" />
                        <div className="ml-auto h-6 w-16 animate-pulse rounded bg-zinc-200 dark:bg-white/10" />
                    </div>
                </div>
                <div className="mt-auto flex justify-end pt-1">
                    <div className="h-11 w-11 animate-pulse rounded-full bg-zinc-200 dark:bg-white/10" />
                </div>
            </div>
        </article>
    )
}

export function ShopProductCardSkeletonGrid({
    count = 6,
    className = "",
}: {
    count?: number
    className?: string
}) {
    return (
        <div
            className={[
                "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3",
                className,
            ].join(" ")}
        >
            {Array.from({ length: count }, (_, i) => (
                <ShopProductCardSkeleton key={i} />
            ))}
        </div>
    )
}
