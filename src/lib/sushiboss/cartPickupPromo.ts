import type { CartLine } from "@/context/CartContext"
import type { ShopProductApi } from "@/lib/sushiboss/shopApi"
import type { ShopFulfillmentChannel } from "@/lib/sushiboss/shopFulfillmentSchedule"
import { isPickupPromoProductId, PICKUP_PROMO_PRODUCT_IDS } from "@/lib/sushiboss/shopPickupPromo"

/** Fallback when cart lines were stored before pickup-promo metadata existed. */
export const PICKUP_PROMO_FALLBACK_CENTS: Record<string, { pickup: number; delivery: number }> = {
    set_chillVibe1kg: { pickup: 45900, delivery: 55900 },
    set_zaberySam: { pickup: 46900, delivery: 65900 },
}

export function hydratePickupPromoCartLine(line: CartLine): CartLine {
    if (!isPickupPromoProductId(line.productId)) return line
    const fallback = PICKUP_PROMO_FALLBACK_CENTS[line.productId]
    const pickup = line.pickupPriceCents ?? fallback?.pickup ?? line.unitPriceCents
    const delivery = line.deliveryPriceCents ?? fallback?.delivery ?? line.unitPriceCents
    return {
        ...line,
        pickupPromo: true,
        pickupPriceCents: pickup,
        deliveryPriceCents: delivery,
    }
}

export function hydratePickupPromoCart(lines: CartLine[]): CartLine[] {
    return lines.map(hydratePickupPromoCartLine)
}

export function cartHasPickupPromo(lines: CartLine[]): boolean {
    return lines.some(l => l.pickupPromo || PICKUP_PROMO_PRODUCT_IDS.includes(l.productId))
}

export function pickupPromoDeliveryUnitCents(product: ShopProductApi): number {
    const compare = product.compareAtCents
    if (compare != null && compare > product.priceCents) return compare
    return product.priceCents
}

export function resolvePickupPromoUnitCents(
    product: ShopProductApi,
    channel: ShopFulfillmentChannel
): number {
    if (!isPickupPromoProductId(product.id)) return product.priceCents
    return channel === "PICKUP" ? product.priceCents : pickupPromoDeliveryUnitCents(product)
}

export function cartLineFromShopProduct(
    product: ShopProductApi,
    nameSnapshot: string,
    channel: ShopFulfillmentChannel
): Omit<CartLine, "quantity"> {
    const pickupPromo = isPickupPromoProductId(product.id)
    return {
        productId: product.id,
        unitPriceCents: resolvePickupPromoUnitCents(product, channel),
        nameSnapshot,
        imagePath: product.imagePath,
        pickupPromo,
        pickupPriceCents: product.priceCents,
        deliveryPriceCents: pickupPromo ? pickupPromoDeliveryUnitCents(product) : undefined,
    }
}

export function unitPriceForPickupPromoLine(
    line: CartLine,
    channel: ShopFulfillmentChannel
): number | null {
    const isPromo = line.pickupPromo ?? isPickupPromoProductId(line.productId)
    if (!isPromo) return null
    const pickup = line.pickupPriceCents ?? line.unitPriceCents
    const delivery = line.deliveryPriceCents ?? line.unitPriceCents
    return channel === "PICKUP" ? pickup : delivery
}

export type PickupPromoRepriceResult = {
    lineId: string
    nameSnapshot: string
    previousCents: number
    nextCents: number
}

export function pickupPromoRepricePlan(
    lines: CartLine[],
    channel: ShopFulfillmentChannel
): PickupPromoRepriceResult[] {
    const plan: PickupPromoRepriceResult[] = []
    for (const line of lines) {
        const next = unitPriceForPickupPromoLine(line, channel)
        if (next == null || !line.id) continue
        if (line.unitPriceCents === next) continue
        plan.push({
            lineId: line.id,
            nameSnapshot: line.nameSnapshot,
            previousCents: line.unitPriceCents,
            nextCents: next,
        })
    }
    return plan
}
