import type { ShopCityId } from "@/lib/i18n/types"

/** Google My Maps layer id (shared across regions; viewport differs per region). */
const DELIVERY_MAP_MID = "1T3OpHXFXNa4Hd6EX9oIDAQGKdLEiU14"

export type DeliveryMapRegionId = "ukraine" | "prague"

export type DeliveryMapUrls = {
    /** iframe `src` on /delivery */
    embedUrl: string
    /** “Open full map” link */
    publicUrl: string
}

/**
 * Map viewports per market/region.
 * To add a new region: add a key here, then map cities in {@link CITY_DELIVERY_MAP_REGION}.
 */
export const DELIVERY_MAP_REGIONS: Record<DeliveryMapRegionId, DeliveryMapUrls> = {
    ukraine: {
        embedUrl: myMapsEmbed("48.15505848470415,35.483275880104046", 6),
        publicUrl: myMapsViewer("48.15505848470415,35.483275880104046", 6),
    },
    prague: {
        embedUrl: myMapsEmbed("50.08916939993392,14.441518742887766", 11),
        publicUrl: myMapsViewer("50.08916939993392,14.441518742887766", 11),
    },
}

/**
 * Explicit city → map region overrides.
 * Ukrainian cities (`ua_*`) default to `ukraine` without listing each city.
 */
export const CITY_DELIVERY_MAP_REGION: Partial<Record<ShopCityId, DeliveryMapRegionId>> = {
    cz_praha: "prague",
}

export function resolveDeliveryMapRegion(cityId: ShopCityId): DeliveryMapRegionId {
    const explicit = CITY_DELIVERY_MAP_REGION[cityId]
    if (explicit) return explicit
    if (cityId.startsWith("ua_")) return "ukraine"
    if (cityId.startsWith("cz_")) return "prague"
    return "ukraine"
}

export function getDeliveryMapUrls(cityId: ShopCityId): DeliveryMapUrls {
    return DELIVERY_MAP_REGIONS[resolveDeliveryMapRegion(cityId)]
}

export function getDeliveryMapUrlsForRegion(regionId: DeliveryMapRegionId): DeliveryMapUrls {
    return DELIVERY_MAP_REGIONS[regionId]
}

/** Optional per-city Google search link on delivery section cards. */
export function buildCitySearchMapHref(query: string): string {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}

function myMapsEmbed(ll: string, z: number): string {
    return `https://www.google.com/maps/d/embed?mid=${DELIVERY_MAP_MID}&hl=ru&ll=${encodeURIComponent(ll)}&z=${z}`
}

function myMapsViewer(ll: string, z: number): string {
    return `https://www.google.com/maps/d/u/0/viewer?mid=${DELIVERY_MAP_MID}&hl=ru&femb=1&ll=${encodeURIComponent(ll)}&z=${z}`
}
