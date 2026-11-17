"use client"

import Image from "next/image"
import clsx from "clsx"
import type { ShopProductApi } from "@/lib/sushiboss/shopApi"
import { formatCzkFromCents, productDisplayName } from "@/lib/sushiboss/shopApi"

export function ProductExtraOptionCard({
    option,
    locale,
    quantity,
    addLabel,
    onAdd,
    onIncrement,
    onDecrement,
    maxQuantity,
}: {
    option: ShopProductApi
    locale: string
    quantity: number
    addLabel: string
    onAdd: () => void
    onIncrement: () => void
    onDecrement: () => void
    maxQuantity?: number
}) {
    const active = quantity > 0
    const atMax = maxQuantity != null && quantity >= maxQuantity
    const name = productDisplayName(option, locale)

    return (
        <div
            className={clsx(
                "flex w-[7.75rem] shrink-0 snap-start flex-col rounded-xl border p-2 transition sm:w-[8.25rem]",
                active
                    ? "border-red-500/55 bg-red-500/10 ring-1 ring-red-500/25"
                    : "border-black/12 bg-zinc-100/70 dark:border-sushiboss-ash/15 dark:bg-[#121b16]"
            )}
        >
            <button
                type="button"
                onClick={() => (active ? onDecrement() : onAdd())}
                className="flex flex-1 flex-col items-center text-left outline-none focus-visible:ring-2 focus-visible:ring-red-500/50 rounded-lg"
            >
                <div className="relative aspect-square w-full max-w-[4.5rem] overflow-hidden rounded-lg bg-zinc-200 dark:bg-black/50">
                    <Image src={option.imagePath} alt={name} fill className="object-cover" sizes="72px" />
                </div>
                <p className="mt-1.5 w-full break-words text-center text-[11px] leading-snug text-zinc-900 dark:text-sushiboss-dust">
                    {name}
                </p>
                <p className="mt-0.5 w-full text-center text-[10px] font-semibold tabular-nums text-sushiboss-brown dark:text-red-200/90">
                    +{formatCzkFromCents(option.priceCents)}
                </p>
            </button>
            <div className="mt-1.5">
                {quantity < 1 ? (
                    <button
                        type="button"
                        onClick={onAdd}
                        className="w-full rounded-lg border border-red-500/45 bg-red-500/10 px-2 py-1.5 text-[11px] font-semibold text-zinc-900 dark:text-sushiboss-dust"
                    >
                        {addLabel}
                    </button>
                ) : (
                    <div className="flex items-center justify-between rounded-full border-2 border-sushiboss-brown/30 bg-sushiboss-brown/[0.08] px-1.5 py-0.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] dark:border-red-500/45 dark:bg-[#2a1214] dark:shadow-none">
                        <button
                            type="button"
                            className="flex h-6 w-6 items-center justify-center rounded-full text-sm text-sushiboss-brown dark:text-zinc-100"
                            onClick={onDecrement}
                            aria-label="-"
                        >
                            −
                        </button>
                        <span className="min-w-[1.25rem] text-center text-xs font-semibold tabular-nums text-sushiboss-chestnut dark:text-zinc-100">
                            {quantity}
                        </span>
                        {!atMax ? (
                            <button
                                type="button"
                                className="flex h-6 w-6 items-center justify-center rounded-full text-sm text-sushiboss-brown dark:text-zinc-100"
                                onClick={onIncrement}
                                aria-label="+"
                            >
                                +
                            </button>
                        ) : (
                            <span className="h-6 w-6" aria-hidden />
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
