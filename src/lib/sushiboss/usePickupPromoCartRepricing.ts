"use client"

import { useEffect, useRef } from "react"
import type { CartLine } from "@/context/CartContext"
import { pickupPromoRepricePlan } from "@/lib/sushiboss/cartPickupPromo"
import type { ShopFulfillmentChannel } from "@/lib/sushiboss/shopFulfillmentSchedule"
import { showNotification } from "@/lib/ui/notifications"

type Args = {
    cartHydrated: boolean
    lines: CartLine[]
    channel: ShopFulfillmentChannel
    reprice: (updates: { lineId: string; unitPriceCents: number }[]) => void
    notify: {
        title: string
        body: string
        hint?: string
    }
}

/** Keeps pickup-promo cart lines aligned with fulfillment channel and surfaces a friendly warning on delivery. */
export function usePickupPromoCartRepricing({ cartHydrated, lines, channel, reprice, notify }: Args) {
    const prevChannelRef = useRef<ShopFulfillmentChannel | null>(null)
    const primedRef = useRef(false)

    useEffect(() => {
        if (!cartHydrated) return
        const plan = pickupPromoRepricePlan(lines, channel)
        if (plan.length > 0) {
            reprice(plan.map(p => ({ lineId: p.lineId, unitPriceCents: p.nextCents })))
        }

        const prev = prevChannelRef.current
        const shouldNotify =
            primedRef.current &&
            prev === "PICKUP" &&
            channel === "DELIVERY" &&
            plan.some(p => p.nextCents > p.previousCents)

        prevChannelRef.current = channel
        primedRef.current = true

        if (!shouldNotify) return

        const names = plan.filter(p => p.nextCents > p.previousCents).map(p => p.nameSnapshot)
        const bullets = names.length > 0 ? names : undefined
        const message = notify.hint ? `${notify.body}\n${notify.hint}` : notify.body
        showNotification(message, "warning", {
            title: notify.title,
            bullets,
        })
    }, [cartHydrated, channel, lines, notify.body, notify.hint, notify.title, reprice])
}
