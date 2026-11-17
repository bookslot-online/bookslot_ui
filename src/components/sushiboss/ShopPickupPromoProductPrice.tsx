import { ShopProductCardPrice } from "@/components/sushiboss/ShopProductCardPrice"
import { formatCzkFromCents } from "@/lib/sushiboss/shopApi"
import type { ShopFulfillmentChannel } from "@/lib/sushiboss/shopFulfillmentSchedule"

type Props = {
    pickupCents: number
    deliveryCents: number
    activeChannel: ShopFulfillmentChannel
    pickupLabel: string
    deliveryLabel: string
}

export function ShopPickupPromoProductPrice({
    pickupCents,
    deliveryCents,
    activeChannel,
    pickupLabel,
    deliveryLabel,
}: Props) {
    if (activeChannel === "PICKUP") {
        return (
            <ShopProductCardPrice
                priceCents={pickupCents}
                compareAtCents={deliveryCents}
                hasDiscount={deliveryCents > pickupCents}
                promoPriceLabel={pickupLabel}
            />
        )
    }

    return (
        <div className="shrink-0 text-right">
            <span className="block text-xl font-bold tabular-nums tracking-tight text-zinc-900 dark:text-sushiboss-dust">
                {formatCzkFromCents(deliveryCents)}
            </span>
            <p className="mt-0.5 text-[10px] tabular-nums text-zinc-500 dark:text-sushiboss-ash">
                {pickupLabel}: {formatCzkFromCents(pickupCents)}
            </p>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-red-600 dark:text-red-400/95">
                {deliveryLabel}
            </p>
        </div>
    )
}
