"use client"

import { Plus } from "lucide-react"
import type { CartLine } from "@/context/CartContext"
import {
    cartLineAddonQuantity,
    formatCartLineAddonName,
    type CartSelectedOption,
} from "@/lib/sushiboss/cartLineAddons"

type CartLineAddonsProps = {
    selectedOptions: NonNullable<CartLine["selectedOptions"]>
    locale: string
    fetchedNamesById?: ReadonlyMap<string, Record<string, string>>
    pendingIds?: ReadonlySet<string>
}

function isUnresolvedTechnicalId(option: CartSelectedOption, name: string): boolean {
    return name === option.optionProductId && /^extra_/i.test(option.optionProductId)
}

export function CartLineAddons({
    selectedOptions,
    locale,
    fetchedNamesById,
    pendingIds,
}: CartLineAddonsProps) {
    if (selectedOptions.length === 0) return null

    return (
        <ul className="mt-2 space-y-1 border-l-2 border-sushiboss-brown/25 pl-2.5 dark:border-red-300/25">
            {selectedOptions.map((option, index) => {
                const name = formatCartLineAddonName(option, locale, fetchedNamesById)
                const qty = cartLineAddonQuantity(option)
                const loading = pendingIds?.has(option.optionProductId) && isUnresolvedTechnicalId(option, name)

                return (
                    <li
                        key={`${option.optionProductId}-${option.groupId ?? ""}-${index}`}
                        className="flex items-start justify-between gap-2 text-xs leading-snug text-zinc-600 dark:text-sushiboss-ash/90"
                    >
                        <div className="flex min-w-0 items-start gap-1.5">
                            <Plus
                                size={12}
                                strokeWidth={2.5}
                                className="mt-0.5 shrink-0 text-sushiboss-brown/80 dark:text-red-300/75"
                                aria-hidden
                            />
                            {loading ? (
                                <span
                                    className="inline-block h-3.5 w-28 animate-pulse rounded bg-zinc-300/60 dark:bg-white/10"
                                    aria-hidden
                                />
                            ) : (
                                <span className="min-w-0">{name}</span>
                            )}
                        </div>
                        <span className="shrink-0 rounded-md bg-zinc-900/8 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-zinc-700 dark:bg-white/12 dark:text-zinc-200">
                            × {qty}
                        </span>
                    </li>
                )
            })}
        </ul>
    )
}
