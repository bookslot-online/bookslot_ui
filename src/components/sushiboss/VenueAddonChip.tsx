"use client"

import clsx from "clsx"
import { formatCzkFromCents } from "@/lib/sushiboss/shopApi"

type VenueAddonChipProps = {
    label: string
    priceCents: number
    quantity: number
    atMax: boolean
    onAdd: () => void
    onDecrement: () => void
    onIncrement: () => void
    addLabel: string
    disabled?: boolean
}

/** Add-on picker chip shared by venue quick-order and line add-ons dialog. */
export function VenueAddonChip({
    label,
    priceCents,
    quantity,
    atMax,
    onAdd,
    onDecrement,
    onIncrement,
    addLabel,
    disabled = false,
}: VenueAddonChipProps) {
    const active = quantity > 0
    return (
        <div
            className={clsx(
                "flex min-h-9 items-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs transition",
                active
                    ? "border-sushiboss-brown/55 bg-sushiboss-brown/12 text-zinc-900 dark:text-zinc-100"
                    : "border-black/10 bg-white/80 text-zinc-700 hover:border-sushiboss-brown/35 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300",
                disabled && "pointer-events-none opacity-60"
            )}
        >
            <button
                type="button"
                disabled={disabled}
                onClick={() => (active ? onDecrement() : onAdd())}
                className="min-w-0 flex-1 text-left disabled:cursor-not-allowed"
            >
                <span className="block font-medium leading-snug">{label}</span>
                <span className="tabular-nums text-[10px] text-zinc-500 dark:text-zinc-400">
                    +{formatCzkFromCents(priceCents)}
                </span>
            </button>
            {active ? (
                <div className="flex shrink-0 items-center gap-0.5 rounded-full border border-black/10 bg-white/90 px-0.5 dark:border-white/15 dark:bg-black/30">
                    <button
                        type="button"
                        disabled={disabled}
                        className="flex h-6 w-6 items-center justify-center rounded-full text-sm disabled:cursor-not-allowed"
                        onClick={onDecrement}
                        aria-label="-"
                    >
                        −
                    </button>
                    <span className="min-w-[1rem] text-center text-xs font-semibold tabular-nums">{quantity}</span>
                    {atMax ? (
                        <span className="h-6 w-6" aria-hidden />
                    ) : (
                        <button
                            type="button"
                            disabled={disabled}
                            className="flex h-6 w-6 items-center justify-center rounded-full text-sm disabled:cursor-not-allowed"
                            onClick={onIncrement}
                            aria-label="+"
                        >
                            +
                        </button>
                    )}
                </div>
            ) : (
                <button
                    type="button"
                    disabled={disabled}
                    onClick={onAdd}
                    className="shrink-0 rounded-md border border-sushiboss-brown/45 bg-sushiboss-brown/10 px-2 py-1 text-[11px] font-semibold text-sushiboss-brown disabled:cursor-not-allowed dark:text-red-200/95"
                >
                    {addLabel}
                </button>
            )}
        </div>
    )
}
