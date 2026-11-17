import type { ShopTranslations } from "@/lib/i18n/types"
import type { DeliveryQuote } from "@/lib/sushiboss/deliveryQuote"
import { formatDeliveryMoney } from "@/lib/sushiboss/deliveryQuote"

function zoneName(quote: DeliveryQuote, shop: ShopTranslations): string {
    if (!quote.zoneLabelKey) return ""
    const key = quote.zoneLabelKey as keyof ShopTranslations
    const label = shop[key]
    return typeof label === "string" ? label : quote.zoneId ?? ""
}

function interpolate(template: string, values: Record<string, string>): string {
    return Object.entries(values).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, v), template)
}

export function buildDeliveryFeeTooltip(quote: DeliveryQuote, shop: ShopTranslations): string | null {
    if (quote.status !== "ok" || !quote.zoneLabelKey) return null
    const zone = zoneName(quote, shop)
    const fee = formatDeliveryMoney(quote.baseDeliveryFee ?? 0, quote.currency)

    if (quote.reason === "jk_free") {
        return shop.cartDeliveryTooltipJkFree
    }
    if (quote.reason === "free_threshold" && quote.freeDeliveryFrom != null) {
        return interpolate(shop.cartDeliveryTooltipFree, {
            zone,
            threshold: formatDeliveryMoney(quote.freeDeliveryFrom, quote.currency),
        })
    }
    if (quote.freeDeliveryFrom == null) {
        return interpolate(shop.cartDeliveryTooltipNoFree, { zone, fee })
    }
    return interpolate(shop.cartDeliveryTooltipPaid, {
        zone,
        fee,
        threshold: formatDeliveryMoney(quote.freeDeliveryFrom, quote.currency),
    })
}
