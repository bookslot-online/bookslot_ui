"use client"

import type { DeliveryAddressPayload } from "@/lib/sushiboss/deliveryAddressApi"
import { formatDeliveryLines } from "@/lib/sushiboss/deliveryAddressApi"

type ShopOrderDeliveryCardProps = {
    address: DeliveryAddressPayload
    sectionTitle: string
    courierNoteLabel: string
    className?: string
}

/** Delivery address + courier note for venue/courier/account order detail cards. */
export function ShopOrderDeliveryCard({
    address,
    sectionTitle,
    courierNoteLabel,
    className = "",
}: ShopOrderDeliveryCardProps) {
    const lines = formatDeliveryLines(address)
    const note = address.note?.trim()

    return (
        <div
            className={`rounded-xl border border-black/10 bg-white/60 p-3 text-sm dark:border-white/10 dark:bg-white/5 ${className}`}
        >
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                {sectionTitle}
            </p>
            {lines.length > 0 ? (
                <div className="mt-2 space-y-0.5 font-medium text-zinc-900 dark:text-zinc-100">
                    {lines.map((ln, i) => (
                        <p key={i} className="leading-snug">{ln}</p>
                    ))}
                </div>
            ) : (
                <p className="mt-2 text-zinc-500">—</p>
            )}
            {note ? (
                <div
                    className="mt-3 rounded-lg border border-rose-500/25 bg-rose-500/8 px-3 py-2 dark:border-rose-400/20 dark:bg-rose-500/10"
                >
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-300">
                        {courierNoteLabel}
                    </p>
                    <p className="mt-1 text-sm leading-snug text-zinc-800 dark:text-zinc-200">{note}</p>
                </div>
            ) : null}
        </div>
    )
}
