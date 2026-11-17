import type { ShopCityId } from "@/lib/i18n/types"
import { isCzechShopCityId } from "@/lib/sushiboss/shopLocations"
import zoneData from "@/data/delivery-zone-polygons.json"
import { pickSmallestContainingPolygon } from "@/lib/sushiboss/pointInPolygon"

export type DeliveryZoneId = "A" | "B" | "C" | "D"

export type ZonePolygonFeature = {
    cityId: ShopCityId
    zoneId: DeliveryZoneId
    name: string
    ring: [number, number][]
}

type ZoneDataFile = {
    features: ZonePolygonFeature[]
}

const FEATURES = (zoneData as unknown as ZoneDataFile).features

/** SushiBoss Praha 7 — same point as on Google My Maps. */
const PRAHA_DEPOT = { latitude: 50.0998978, longitude: 14.4278841 }

/** Radius fallback (km) when KML polygons have gaps — matches /delivery page. */
const PRAHA_RADIUS_KM: { zoneId: DeliveryZoneId; maxKm: number }[] = [
    { zoneId: "A", maxKm: 4 },
    { zoneId: "B", maxKm: 6 },
    { zoneId: "C", maxKm: 10 },
]

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const toRad = (d: number) => (d * Math.PI) / 180
    const dLat = toRad(lat2 - lat1)
    const dLng = toRad(lng2 - lng1)
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function findPrahaZoneByRadius(latitude: number, longitude: number): DeliveryZoneId | null {
    const km = haversineKm(PRAHA_DEPOT.latitude, PRAHA_DEPOT.longitude, latitude, longitude)
    if (km > PRAHA_RADIUS_KM[PRAHA_RADIUS_KM.length - 1].maxKm) return null
    for (const band of PRAHA_RADIUS_KM) {
        if (km <= band.maxKm) return band.zoneId
    }
    return null
}

function findZoneByPolygons(
    cityId: ShopCityId,
    latitude: number,
    longitude: number
): { zoneId: DeliveryZoneId; placemarkName: string } | null {
    // Prague polygons are keyed by the legacy branch id cz_praha_holesovice; both Prague
    // branches share the same delivery zones, so match any cz_praha* feature.
    const isPraha = cityId === "cz_praha"
    const candidates = FEATURES.filter(f => (isPraha ? f.cityId.startsWith("cz_praha") : f.cityId === cityId)).map(f => ({
        ring: f.ring,
        meta: { zoneId: f.zoneId, placemarkName: f.name },
    }))
    const hit = pickSmallestContainingPolygon(longitude, latitude, candidates)
    if (!hit) return null
    const meta = hit.meta as { zoneId: DeliveryZoneId; placemarkName: string }
    return { zoneId: meta.zoneId, placemarkName: meta.placemarkName }
}

/**
 * Resolves delivery zone for a coordinate.
 *
 * 1. Loads polygons exported from the official Google My Maps layer.
 * 2. Uses ray-casting point-in-polygon; if several polygons match, picks the smallest (most specific).
 * 3. For Prague only: if no polygon matches (KML gaps / boundary drift), falls back to distance
 *    from the Holešovice store: green ≤4 km, yellow ≤6 km, grey ≤10 km — same as /delivery.
 */
export function findDeliveryZoneAt(
    cityId: ShopCityId,
    latitude: number,
    longitude: number
): { zoneId: DeliveryZoneId; placemarkName: string; source: "polygon" | "praha_radius" } | null {
    const fromPolygon = findZoneByPolygons(cityId, latitude, longitude)
    if (fromPolygon) {
        return { ...fromPolygon, source: "polygon" }
    }

    if (isCzechShopCityId(cityId)) {
        const zoneId = findPrahaZoneByRadius(latitude, longitude)
        if (zoneId) {
            return {
                zoneId,
                placemarkName: `Praha radius ~${PRAHA_RADIUS_KM.find(b => b.zoneId === zoneId)?.maxKm ?? "?"} km`,
                source: "praha_radius",
            }
        }
    }

    return null
}
