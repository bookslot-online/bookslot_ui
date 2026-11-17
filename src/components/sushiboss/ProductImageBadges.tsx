"use client"

const DISCOUNT_BADGE_CLASS =
    "inline-flex items-center rounded-full border border-sushiboss-brown/55 bg-gradient-to-r from-sushiboss-chestnut/95 via-sushiboss-brown/95 to-sushiboss-chestnut/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white shadow-lg shadow-black/30 backdrop-blur-sm dark:text-sushiboss-dust"

const NEW_BADGE_CLASS =
    "inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[10px] font-semibold tracking-wide text-emerald-700 dark:text-emerald-300"

export function ProductImageBadges({
    discountPercent,
    newProduct,
    discountLabel,
    newLabel,
    layout = "card",
}: {
    discountPercent: number | null
    newProduct?: boolean
    discountLabel: string
    newLabel: string
    /** `dialog` shifts the new badge left so it does not overlap the close button. */
    layout?: "card" | "dialog"
}) {
    const showDiscount = discountPercent != null
    const showNew = Boolean(newProduct)
    if (!showDiscount && !showNew) return null

    const newPosition = layout === "dialog" ? "absolute right-14 top-3 z-[1]" : "absolute right-3 top-3 z-[1]"

    return (
        <>
            {showDiscount ? (
                <div className="absolute left-3 top-3 z-[1]">
                    <span className={DISCOUNT_BADGE_CLASS}>{discountLabel}</span>
                </div>
            ) : null}
            {showNew ? (
                <div className={newPosition}>
                    <span className={NEW_BADGE_CLASS}>{newLabel}</span>
                </div>
            ) : null}
        </>
    )
}
