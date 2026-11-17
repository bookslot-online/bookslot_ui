import type { ShopCityId } from "@/lib/i18n/types"
import type { DeliveryAddressPayload } from "@/lib/sushiboss/deliveryAddressApi"
import { findDeliveryZoneAt, type DeliveryZoneId } from "@/lib/sushiboss/deliveryZoneLookup"
import {
    getCityCurrency,
    getZonePricing,
    type DeliveryCurrency,
    type ZonePricingRule,
} from "@/lib/sushiboss/deliveryZoneRules"

export type DeliveryQuoteReason =
    | "free_threshold"
    | "zone_fee"
    | "jk_free"
    | "below_min_order"

export type DeliveryQuote = {
    status: "ok" | "no_coords" | "outside_zones" | "unknown_city"
    deliveryFeeCents: number
    subtotalCents: number
    totalCents: number
    currency: DeliveryCurrency
    zoneId: DeliveryZoneId | null
    zoneLabelKey: string | null
    reason: DeliveryQuoteReason | null
    /** Whole currency units for i18n interpolation */
    freeDeliveryFrom: number | null
    minOrder: number | null
    baseDeliveryFee: number | null
}

function subtotalWholeFromCents(subtotalCents: number): number {
    return Math.round(subtotalCents / 100)
}

function toCents(amount: number): number {
    return amount * 100
}

function resolvePaidFee(subtotalWhole: number, rule: ZonePricingRule): number {
    if (!rule.feeTiers?.length) return rule.deliveryFee
    let fee = rule.deliveryFee
    let bestFrom = Number.NEGATIVE_INFINITY
    for (const tier of rule.feeTiers) {
        if (subtotalWhole >= tier.from && tier.from >= bestFrom) {
            fee = tier.fee
            bestFrom = tier.from
        }
    }
    return fee
}

function computeFee(
    subtotalWhole: number,
    rule: ZonePricingRule
): { feeWhole: number; reason: DeliveryQuoteReason | null } {
    if (rule.minOrder === 0 && rule.deliveryFee === 0 && rule.freeDeliveryFrom === 0) {
        return { feeWhole: 0, reason: "jk_free" }
    }
    if (rule.freeDeliveryFrom != null && subtotalWhole >= rule.freeDeliveryFrom) {
        return { feeWhole: 0, reason: "free_threshold" }
    }
    return { feeWhole: resolvePaidFee(subtotalWhole, rule), reason: "zone_fee" }
}

export function calculateDeliveryQuote(
    cityId: ShopCityId,
    subtotalCents: number,
    address: DeliveryAddressPayload
): DeliveryQuote {
    const currency = getCityCurrency(cityId)
    const subtotalWhole = subtotalWholeFromCents(subtotalCents)
    const base: Omit<DeliveryQuote, "status" | "deliveryFeeCents" | "totalCents" | "reason"> = {
        subtotalCents,
        currency,
        zoneId: null,
        zoneLabelKey: null,
        freeDeliveryFrom: null,
        minOrder: null,
        baseDeliveryFee: null,
    }

    const lat = address.latitude
    const lng = address.longitude
    if (lat == null || lng == null || !Number.isFinite(lat) || !Number.isFinite(lng)) {
        return {
            ...base,
            status: "no_coords",
            deliveryFeeCents: 0,
            totalCents: subtotalCents,
            reason: null,
        }
    }

    const zoneHit = findDeliveryZoneAt(cityId, lat, lng)
    if (!zoneHit) {
        return {
            ...base,
            status: "outside_zones",
            deliveryFeeCents: 0,
            totalCents: subtotalCents,
            reason: null,
        }
    }

    const rule = getZonePricing(cityId, zoneHit.zoneId)
    if (!rule) {
        return {
            ...base,
            status: "unknown_city",
            deliveryFeeCents: 0,
            totalCents: subtotalCents,
            reason: null,
            zoneId: zoneHit.zoneId,
        }
    }

    const { feeWhole, reason } = computeFee(subtotalWhole, rule)
    const deliveryFeeCents = toCents(feeWhole)

    return {
        status: "ok",
        subtotalCents,
        deliveryFeeCents,
        totalCents: subtotalCents + deliveryFeeCents,
        currency,
        zoneId: zoneHit.zoneId,
        zoneLabelKey: rule.labelKey,
        reason,
        freeDeliveryFrom: rule.freeDeliveryFrom,
        minOrder: rule.minOrder,
        baseDeliveryFee: feeWhole > 0 ? feeWhole : rule.deliveryFee,
    }
}

export function formatDeliveryMoney(amountWhole: number, currency: DeliveryCurrency): string {
    if (currency === "CZK") {
        return `${amountWhole.toLocaleString("cs-CZ")} Kč`
    }
    return `${amountWhole.toLocaleString("uk-UA")} грн`
}

export function formatDeliveryMoneyFromCents(cents: number, currency: DeliveryCurrency): string {
    return formatDeliveryMoney(Math.round(cents / 100), currency)
}
