import type { ShopBranchId } from "@/lib/sushiboss/shopBranchTypes"
import { getShopBranch, SHOP_BRANCHES } from "@/lib/sushiboss/shopBranches"

type GeoCandidate = {
    branchId: ShopBranchId
    lat: number
    lon: number
}

/** Approximate city centres when a branch has no coordinates. */
const BRANCH_COORD_OVERRIDES: Partial<Record<ShopBranchId, { lat: number; lon: number }>> = {
    ua_avantgarda: { lat: 46.418, lon: 30.755 },
    ua_bila_tserkva: { lat: 49.798, lon: 30.115 },
    ua_vinnytsia: { lat: 49.233, lon: 28.468 },
    ua_dnipro: { lat: 48.464, lon: 35.046 },
    ua_zhytomyr: { lat: 50.254, lon: 28.658 },
    ua_ivano_frankivsk: { lat: 48.922, lon: 24.711 },
    ua_izmail: { lat: 45.351, lon: 28.836 },
    ua_irpin: { lat: 50.521, lon: 30.25 },
    ua_kyiv: { lat: 50.45, lon: 30.523 },
    ua_kropyvnytskyi: { lat: 48.508, lon: 32.265 },
    ua_lutsk: { lat: 50.747, lon: 25.325 },
    ua_lviv: { lat: 49.839, lon: 24.029 },
    ua_mykolaiv: { lat: 46.975, lon: 31.995 },
    ua_odesa: { lat: 46.482, lon: 30.723 },
    ua_ternopil: { lat: 49.553, lon: 25.594 },
    ua_kharkiv: { lat: 49.993, lon: 36.231 },
    ua_khmelnytskyi: { lat: 49.422, lon: 26.987 },
    ua_chornomorsk: { lat: 46.301, lon: 30.655 },
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const toRad = (d: number) => (d * Math.PI) / 180
    const dLat = toRad(lat2 - lat1)
    const dLon = toRad(lon2 - lon1)
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function resolveBranchCoords(branchId: ShopBranchId): { lat: number; lon: number } | null {
    const branch = SHOP_BRANCHES[branchId]
    if (!branch) return null
    if (branch.lat != null && branch.lon != null) {
        return { lat: branch.lat, lon: branch.lon }
    }
    return BRANCH_COORD_OVERRIDES[branch.cityId] ?? BRANCH_COORD_OVERRIDES[branchId] ?? null
}

function buildGeoCandidates(): GeoCandidate[] {
    const out: GeoCandidate[] = []
    for (const branch of Object.values(SHOP_BRANCHES)) {
        const coords = resolveBranchCoords(branch.id)
        if (coords) out.push({ branchId: branch.id, ...coords })
    }
    return out
}

const GEO_CANDIDATES = buildGeoCandidates()

export function findNearestShopBranchId(latitude: number, longitude: number): ShopBranchId {
    let best: GeoCandidate | null = null
    let bestKm = Infinity

    for (const c of GEO_CANDIDATES) {
        const km = haversineKm(latitude, longitude, c.lat, c.lon)
        if (km < bestKm) {
            bestKm = km
            best = c
        }
    }

    return best?.branchId ?? "cz_praha_holesovice"
}

export function requestNearestShopBranchId(): Promise<ShopBranchId> {
    return new Promise((resolve, reject) => {
        if (typeof navigator === "undefined" || !navigator.geolocation) {
            reject(new Error("geolocation_unavailable"))
            return
        }
        navigator.geolocation.getCurrentPosition(
            pos => {
                resolve(findNearestShopBranchId(pos.coords.latitude, pos.coords.longitude))
            },
            err => {
                reject(err.code === 1 ? new Error("geolocation_denied") : new Error("geolocation_failed"))
            },
            { enableHighAccuracy: true, timeout: 12_000, maximumAge: 60_000 }
        )
    })
}

/** @deprecated Use {@link findNearestShopBranchId}. */
export function findNearestShopCityId(latitude: number, longitude: number) {
    return getShopBranch(findNearestShopBranchId(latitude, longitude)).cityId
}

export function requestNearestShopCityId() {
    return requestNearestShopBranchId().then(id => getShopBranch(id).cityId)
}
