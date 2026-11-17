"use client"

import type { ShopProductSetContent } from "@/lib/sushiboss/productSetContent"
import {
    capitalizeIncludedLineText,
    compositionItemLabel,
    sidesRows,
} from "@/lib/sushiboss/productSetContent"
import { formatCountWord, normalizeLocale } from "@/lib/i18n"
import type { CountWordForms } from "@/lib/i18n/types"

const panelClass =
    "min-w-0 rounded-xl border border-black/10 bg-zinc-100/70 p-3 text-sm text-zinc-700 dark:border-sushiboss-ash/15 dark:bg-[#121b16] dark:text-sushiboss-ash"

const sectionTitleClass =
    "text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-sushiboss-ash/80"

function IncludedQuantityRow({ name, qty }: { name: string; qty: string }) {
    return (
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="min-w-0 shrink break-words leading-snug">{name}</span>
            <span
                className="min-w-0 flex-1 border-b border-dotted border-zinc-400/60 dark:border-sushiboss-ash/35"
                aria-hidden
            />
            <span className="shrink-0 tabular-nums">{qty}</span>
        </div>
    )
}

export function SetProductContent({
    content,
    compositionTitle,
    setIncludedLabels,
    locale,
}: {
    content: ShopProductSetContent
    compositionTitle?: string
    setIncludedLabels: {
        sides: string
        rolls: string
        soy: string
        ginger: string
        wasabi: string
        giftPrefix: string
        pcs: CountWordForms
    }
    locale: string
}) {
    const items = content.items?.filter(item => compositionItemLabel(item, locale)) ?? []
    const loc = normalizeLocale(locale) ?? "en"
    const sides = content.sides
    const pieceCount = content.pieceCount
    const hasIncluded = Boolean(sides) || pieceCount != null
    if (items.length === 0 && !hasIncluded) return null

    return (
        <div className="grid gap-4 md:grid-cols-2">
            {items.length > 0 ? (
                <div className={`${panelClass} space-y-2`}>
                    {compositionTitle ? <h3 className={sectionTitleClass}>{compositionTitle}</h3> : null}
                    <ul className="list-none space-y-1">
                        {items.map((item, i) => {
                            const name = compositionItemLabel(item, locale)
                            const labeled = item.gift
                                ? `${setIncludedLabels.giftPrefix} ${name}`.trim()
                                : name
                            const qty =
                                item.quantity != null
                                    ? formatCountWord(loc, item.quantity, setIncludedLabels.pcs)
                                    : null
                            return (
                                <li key={`${item.productId ?? item.catalogKey ?? i}-${i}`}>
                                    {qty ? (
                                        <IncludedQuantityRow
                                            name={capitalizeIncludedLineText(labeled, loc)}
                                            qty={qty}
                                        />
                                    ) : (
                                        <span className="break-words leading-snug">
                                            {capitalizeIncludedLineText(labeled, loc)}
                                        </span>
                                    )}
                                </li>
                            )
                        })}
                    </ul>
                </div>
            ) : null}
            {hasIncluded ? (
                <div className={`${panelClass} space-y-2.5`}>
                    {sides ? (
                        <div className="space-y-1.5">
                            <h3 className={sectionTitleClass}>{setIncludedLabels.sides}</h3>
                            <ul className="list-none space-y-1">
                                {sidesRows(setIncludedLabels, sides).map(row => (
                                    <li key={row.key}>
                                        <IncludedQuantityRow
                                            name={capitalizeIncludedLineText(row.name, loc)}
                                            qty={formatCountWord(loc, row.quantity, setIncludedLabels.pcs)}
                                        />
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ) : null}
                    {pieceCount != null ? (
                        <IncludedQuantityRow
                            name={setIncludedLabels.rolls}
                            qty={formatCountWord(loc, pieceCount, setIncludedLabels.pcs)}
                        />
                    ) : null}
                </div>
            ) : null}
        </div>
    )
}
