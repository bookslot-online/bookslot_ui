import { formatCzkFromCents } from "@/lib/sushiboss/shopApi"

type Props = {
    priceCents: number
    compareAtCents?: number | null
    hasDiscount: boolean
    promoPriceLabel: string
}

/** Right-aligned price stack for catalog product cards (home + category pages). */
export function ShopProductCardPrice({ priceCents, compareAtCents, hasDiscount, promoPriceLabel }: Props) {
    return (
        <div className="shrink-0 text-right">
            {hasDiscount && compareAtCents != null ? (
                <p className="text-sm font-semibold tabular-nums text-zinc-500 line-through decoration-2 decoration-rose-500/70 decoration-solid dark:text-zinc-500 dark:decoration-rose-400/75">
                    {formatCzkFromCents(compareAtCents)}
                </p>
            ) : null}
            <div className="mt-0.5 flex flex-col items-end gap-0.5">
                <span className="text-xl font-bold tabular-nums tracking-tight text-zinc-900 drop-shadow-sm dark:text-sushiboss-dust">
                    {formatCzkFromCents(priceCents)}
                </span>
                {hasDiscount ? (
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-red-600 dark:text-red-400/95">
                        {promoPriceLabel}
                    </span>
                ) : null}
            </div>
        </div>
    )
}
