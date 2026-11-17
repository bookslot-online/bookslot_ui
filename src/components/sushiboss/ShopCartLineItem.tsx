"use client"

import Image from "next/image"
import Link from "next/link"
import type { CartLine } from "@/context/CartContext"
import { CartLineAddons } from "@/components/sushiboss/CartLineAddons"
import { ShopLineQtyControl } from "@/components/sushiboss/ShopLineQtyControl"
import { resolveCartLineId, shopProductHref } from "@/lib/sushiboss/cartLineId"
import { formatCzkFromCents } from "@/lib/sushiboss/shopApi"

type ShopCartLineItemProps = {
    line: CartLine
    locale: string
    addLabel: string
    removeLabel: string
    fetchedNamesById: ReadonlyMap<string, Record<string, string>>
    pendingIds: ReadonlySet<string>
    onAdd: () => void
    onIncrement: () => void
    onDecrement: () => void
    onRemove: () => void
    pickupDealLabel?: string | null
}

export function ShopCartLineItem({
    line,
    locale,
    addLabel,
    removeLabel,
    fetchedNamesById,
    pendingIds,
    onAdd,
    onIncrement,
    onDecrement,
    onRemove,
    pickupDealLabel,
}: ShopCartLineItemProps) {
    const lineId = resolveCartLineId(line)
    const productHref = shopProductHref(line.productId, lineId)

    return (
        <li className="flex flex-col gap-3 rounded-2xl border border-black/10 bg-zinc-100/90 p-4 dark:border-sushiboss-ash/20 dark:bg-[#0f1612] sm:flex-row sm:items-start sm:gap-3 sm:p-3">
            <Link
                href={productHref}
                className="group flex min-w-0 flex-1 gap-3 rounded-xl outline-none transition hover:opacity-95 focus-visible:ring-2 focus-visible:ring-sushiboss-brown/50 dark:focus-visible:ring-red-300/40"
            >
                <div className="relative h-[5.25rem] w-[5.25rem] shrink-0 overflow-hidden rounded-xl bg-zinc-200 dark:bg-black/40 sm:h-20 sm:w-20">
                    <Image
                        src={line.imagePath}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="(max-width:640px) 84px, 80px"
                    />
                </div>
                <div className="min-w-0 flex-1">
                    <p className="break-words text-base font-medium leading-snug text-zinc-900 underline-offset-2 group-hover:underline dark:text-sushiboss-dust">
                        {line.nameSnapshot}
                    </p>
                    <p className="mt-0.5 text-sm tabular-nums text-sushiboss-brown dark:text-red-200/90">
                        {formatCzkFromCents(line.unitPriceCents)} × {line.quantity}
                    </p>
                    {line.pickupPromo && pickupDealLabel ? (
                        <p className="mt-1 text-[11px] font-medium text-zinc-600 dark:text-sushiboss-ash">
                            {pickupDealLabel}
                        </p>
                    ) : null}
                    <CartLineAddons
                        selectedOptions={line.selectedOptions ?? []}
                        locale={locale}
                        fetchedNamesById={fetchedNamesById}
                        pendingIds={pendingIds}
                    />
                </div>
            </Link>
            <div className="min-w-0 w-full shrink-0 sm:mt-1 sm:w-auto sm:self-center">
                <ShopLineQtyControl
                    quantity={line.quantity}
                    addLabel={addLabel}
                    removeLabel={removeLabel}
                    onAdd={onAdd}
                    onIncrement={onIncrement}
                    onDecrement={onDecrement}
                    onRemove={onRemove}
                    className="w-full justify-between sm:w-auto sm:justify-end"
                />
            </div>
        </li>
    )
}
