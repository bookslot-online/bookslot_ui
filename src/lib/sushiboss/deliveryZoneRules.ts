import type { ShopCityId } from "@/lib/i18n/types"
import type { DeliveryZoneId } from "@/lib/sushiboss/deliveryZoneLookup"

export type DeliveryCurrency = "CZK" | "UAH"

export type ZoneDeliveryFeeTier = {
    /** Inclusive order subtotal (whole currency units) from which this fee applies */
    from: number
    fee: number
}

export type ZonePricingRule = {
    zoneId: DeliveryZoneId
    /** i18n key suffix: deliveryZoneGreen, deliveryZoneA, … */
    labelKey: string
    minOrder: number
    deliveryFee: number
    /** null = free delivery not available in this zone */
    freeDeliveryFrom: number | null
    /** Optional paid brackets; highest matching `from` wins until `freeDeliveryFrom`. */
    feeTiers?: ZoneDeliveryFeeTier[]
}

export type CityDeliveryRules = {
    currency: DeliveryCurrency
    zones: ZonePricingRule[]
}

/** Whole currency units (Kč / грн) — matches /delivery page copy. */
export const CITY_DELIVERY_RULES: Partial<Record<ShopCityId, CityDeliveryRules>> = {
    cz_praha: {
        currency: "CZK",
        zones: [
            { zoneId: "A", labelKey: "deliveryZoneGreen", minOrder: 400, deliveryFee: 50, freeDeliveryFrom: 600 },
            { zoneId: "B", labelKey: "deliveryZoneYellow", minOrder: 500, deliveryFee: 50, freeDeliveryFrom: 1000 },
            {
                zoneId: "C",
                labelKey: "deliveryZoneGray",
                minOrder: 600,
                deliveryFee: 100,
                freeDeliveryFrom: 1500,
                feeTiers: [
                    { from: 600, fee: 100 },
                    { from: 899, fee: 50 },
                ],
            },
        ],
    },
    ua_bila_tserkva: {
        currency: "UAH",
        zones: [
            { zoneId: "A", labelKey: "deliveryZoneA", minOrder: 199, deliveryFee: 60, freeDeliveryFrom: 499 },
            { zoneId: "B", labelKey: "deliveryZoneB", minOrder: 300, deliveryFee: 70, freeDeliveryFrom: 500 },
            { zoneId: "C", labelKey: "deliveryZoneC", minOrder: 699, deliveryFee: 150, freeDeliveryFrom: 1000 },
        ],
    },
    ua_vinnytsia: {
        currency: "UAH",
        zones: [
            { zoneId: "A", labelKey: "deliveryZoneA", minOrder: 250, deliveryFee: 60, freeDeliveryFrom: 500 },
            { zoneId: "B", labelKey: "deliveryZoneB", minOrder: 399, deliveryFee: 70, freeDeliveryFrom: 700 },
            { zoneId: "C", labelKey: "deliveryZoneC", minOrder: 800, deliveryFee: 150, freeDeliveryFrom: 1300 },
            { zoneId: "D", labelKey: "deliveryZoneD", minOrder: 1000, deliveryFee: 250, freeDeliveryFrom: 1700 },
        ],
    },
    ua_dnipro: {
        currency: "UAH",
        zones: [
            { zoneId: "A", labelKey: "deliveryZoneA", minOrder: 399, deliveryFee: 60, freeDeliveryFrom: 599 },
            { zoneId: "B", labelKey: "deliveryZoneB", minOrder: 499, deliveryFee: 70, freeDeliveryFrom: 699 },
            { zoneId: "C", labelKey: "deliveryZoneC", minOrder: 799, deliveryFee: 150, freeDeliveryFrom: 1500 },
            { zoneId: "D", labelKey: "deliveryZoneD", minOrder: 799, deliveryFee: 200, freeDeliveryFrom: 1700 },
        ],
    },
    ua_zhytomyr: {
        currency: "UAH",
        zones: [
            { zoneId: "A", labelKey: "deliveryZoneA", minOrder: 0, deliveryFee: 60, freeDeliveryFrom: 500 },
            { zoneId: "B", labelKey: "deliveryZoneB", minOrder: 0, deliveryFee: 100, freeDeliveryFrom: 1000 },
            { zoneId: "C", labelKey: "deliveryZoneC", minOrder: 899, deliveryFee: 150, freeDeliveryFrom: 1699 },
        ],
    },
    ua_avantgarda: {
        currency: "UAH",
        zones: [
            { zoneId: "A", labelKey: "deliveryZoneA", minOrder: 0, deliveryFee: 0, freeDeliveryFrom: 0 },
            { zoneId: "B", labelKey: "deliveryZoneB", minOrder: 399, deliveryFee: 65, freeDeliveryFrom: 599 },
            { zoneId: "C", labelKey: "deliveryZoneC", minOrder: 499, deliveryFee: 100, freeDeliveryFrom: 799 },
        ],
    },
    ua_ivano_frankivsk: {
        currency: "UAH",
        zones: [
            { zoneId: "A", labelKey: "deliveryZoneA", minOrder: 399, deliveryFee: 60, freeDeliveryFrom: 500 },
            { zoneId: "B", labelKey: "deliveryZoneB", minOrder: 400, deliveryFee: 70, freeDeliveryFrom: 600 },
            { zoneId: "C", labelKey: "deliveryZoneC", minOrder: 600, deliveryFee: 150, freeDeliveryFrom: 1300 },
        ],
    },
    ua_irpin: {
        currency: "UAH",
        zones: [
            { zoneId: "A", labelKey: "deliveryZoneA", minOrder: 200, deliveryFee: 50, freeDeliveryFrom: 549 },
            { zoneId: "B", labelKey: "deliveryZoneB", minOrder: 400, deliveryFee: 70, freeDeliveryFrom: 800 },
            { zoneId: "C", labelKey: "deliveryZoneC", minOrder: 800, deliveryFee: 150, freeDeliveryFrom: 1300 },
            { zoneId: "D", labelKey: "deliveryZoneD", minOrder: 999, deliveryFee: 200, freeDeliveryFrom: 1500 },
        ],
    },
    ua_izmail: {
        currency: "UAH",
        zones: [
            { zoneId: "A", labelKey: "deliveryZoneA", minOrder: 0, deliveryFee: 60, freeDeliveryFrom: 400 },
            { zoneId: "B", labelKey: "deliveryZoneB", minOrder: 500, deliveryFee: 70, freeDeliveryFrom: 800 },
        ],
    },
    ua_kyiv: {
        currency: "UAH",
        zones: [
            { zoneId: "A", labelKey: "deliveryZoneA", minOrder: 399, deliveryFee: 70, freeDeliveryFrom: 699 },
            { zoneId: "B", labelKey: "deliveryZoneB", minOrder: 499, deliveryFee: 70, freeDeliveryFrom: 899 },
            { zoneId: "C", labelKey: "deliveryZoneC", minOrder: 899, deliveryFee: 150, freeDeliveryFrom: 1999 },
            { zoneId: "D", labelKey: "deliveryZoneD", minOrder: 1000, deliveryFee: 200, freeDeliveryFrom: 2000 },
        ],
    },
    ua_kropyvnytskyi: {
        currency: "UAH",
        zones: [
            { zoneId: "A", labelKey: "deliveryZoneA", minOrder: 199, deliveryFee: 60, freeDeliveryFrom: 499 },
            { zoneId: "B", labelKey: "deliveryZoneB", minOrder: 499, deliveryFee: 60, freeDeliveryFrom: 699 },
            { zoneId: "C", labelKey: "deliveryZoneC", minOrder: 799, deliveryFee: 150, freeDeliveryFrom: 1199 },
        ],
    },
    ua_lutsk: {
        currency: "UAH",
        zones: [
            { zoneId: "A", labelKey: "deliveryZoneA", minOrder: 299, deliveryFee: 60, freeDeliveryFrom: 500 },
            { zoneId: "B", labelKey: "deliveryZoneB", minOrder: 599, deliveryFee: 60, freeDeliveryFrom: 799 },
        ],
    },
    ua_lviv: {
        currency: "UAH",
        zones: [
            { zoneId: "A", labelKey: "deliveryZoneA", minOrder: 499, deliveryFee: 80, freeDeliveryFrom: 699 },
            { zoneId: "B", labelKey: "deliveryZoneB", minOrder: 499, deliveryFee: 80, freeDeliveryFrom: 799 },
            { zoneId: "C", labelKey: "deliveryZoneC", minOrder: 799, deliveryFee: 150, freeDeliveryFrom: 1500 },
        ],
    },
    ua_mykolaiv: {
        currency: "UAH",
        zones: [
            { zoneId: "A", labelKey: "deliveryZoneA", minOrder: 249, deliveryFee: 70, freeDeliveryFrom: 499 },
            { zoneId: "B", labelKey: "deliveryZoneB", minOrder: 399, deliveryFee: 70, freeDeliveryFrom: 599 },
            { zoneId: "C", labelKey: "deliveryZoneC", minOrder: 599, deliveryFee: 200, freeDeliveryFrom: 1000 },
        ],
    },
    ua_odesa: {
        currency: "UAH",
        zones: [
            { zoneId: "A", labelKey: "deliveryZoneA", minOrder: 399, deliveryFee: 50, freeDeliveryFrom: 499 },
            { zoneId: "B", labelKey: "deliveryZoneB", minOrder: 399, deliveryFee: 65, freeDeliveryFrom: 599 },
            { zoneId: "C", labelKey: "deliveryZoneC", minOrder: 399, deliveryFee: 89, freeDeliveryFrom: 799 },
        ],
    },
    ua_ternopil: {
        currency: "UAH",
        zones: [
            { zoneId: "A", labelKey: "deliveryZoneA", minOrder: 399, deliveryFee: 60, freeDeliveryFrom: 599 },
            { zoneId: "B", labelKey: "deliveryZoneB", minOrder: 599, deliveryFee: 100, freeDeliveryFrom: 1000 },
            { zoneId: "C", labelKey: "deliveryZoneC", minOrder: 600, deliveryFee: 200, freeDeliveryFrom: 1500 },
        ],
    },
    ua_chornomorsk: {
        currency: "UAH",
        zones: [
            { zoneId: "A", labelKey: "deliveryZoneA", minOrder: 0, deliveryFee: 60, freeDeliveryFrom: 300 },
            { zoneId: "B", labelKey: "deliveryZoneB", minOrder: 600, deliveryFee: 120, freeDeliveryFrom: 1000 },
            { zoneId: "C", labelKey: "deliveryZoneC", minOrder: 600, deliveryFee: 120, freeDeliveryFrom: 1000 },
        ],
    },
    ua_kharkiv: {
        currency: "UAH",
        zones: [
            { zoneId: "A", labelKey: "deliveryZoneA", minOrder: 249, deliveryFee: 50, freeDeliveryFrom: 499 },
            { zoneId: "B", labelKey: "deliveryZoneB", minOrder: 399, deliveryFee: 50, freeDeliveryFrom: 699 },
            { zoneId: "C", labelKey: "deliveryZoneC", minOrder: 599, deliveryFee: 140, freeDeliveryFrom: 999 },
            { zoneId: "D", labelKey: "deliveryZoneD", minOrder: 1000, deliveryFee: 200, freeDeliveryFrom: 1500 },
        ],
    },
    ua_khmelnytskyi: {
        currency: "UAH",
        zones: [
            { zoneId: "A", labelKey: "deliveryZoneA", minOrder: 200, deliveryFee: 50, freeDeliveryFrom: 500 },
            { zoneId: "B", labelKey: "deliveryZoneB", minOrder: 300, deliveryFee: 80, freeDeliveryFrom: 650 },
        ],
    },
}

export function getZonePricing(cityId: ShopCityId, zoneId: DeliveryZoneId): ZonePricingRule | null {
    const city = CITY_DELIVERY_RULES[cityId]
    if (!city) return null
    return city.zones.find(z => z.zoneId === zoneId) ?? null
}

export function getCityCurrency(cityId: ShopCityId): DeliveryCurrency {
    return CITY_DELIVERY_RULES[cityId]?.currency ?? (cityId.startsWith("cz_") ? "CZK" : "UAH")
}
