import clsx from "clsx"

type ShopDueAtDeliveryBadgeProps = {
    label: string
    className?: string
    /** emphasis = list banner; subtle = compact per-line hint */
    variant?: "emphasis" | "subtle"
}

export function ShopDueAtDeliveryBadge({
    label,
    className,
    variant = "emphasis",
}: ShopDueAtDeliveryBadgeProps) {
    if (variant === "subtle") {
        return (
            <span
                className={clsx(
                    "inline-flex shrink-0 items-center rounded px-1.5 py-0.5",
                    "text-[10px] font-medium leading-tight text-amber-800/90 dark:text-amber-200/90",
                    className
                )}
            >
                {label}
            </span>
        )
    }

    return (
        <span
            className={clsx(
                "inline-flex shrink-0 items-center rounded-md border border-amber-500/35 bg-amber-500/10 px-2 py-0.5",
                "text-[10px] font-semibold uppercase leading-none tracking-wide text-amber-900",
                "dark:border-amber-400/30 dark:bg-amber-500/12 dark:text-amber-100",
                className
            )}
        >
            {label}
        </span>
    )
}
