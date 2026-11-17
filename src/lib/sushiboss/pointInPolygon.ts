/** Ray-casting point-in-polygon (ring is [lng, lat][]). */
export function pointInPolygon(lng: number, lat: number, ring: [number, number][]): boolean {
    let inside = false
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i]
        const [xj, yj] = ring[j]
        const intersect =
            yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi + 0.0) + xi
        if (intersect) inside = !inside
    }
    return inside
}

function ringArea(ring: [number, number][]): number {
    let area = 0
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i]
        const [xj, yj] = ring[j]
        area += (xj + xi) * (yj - yi)
    }
    return Math.abs(area / 2)
}

export function pickSmallestContainingPolygon(
    lng: number,
    lat: number,
    polygons: { ring: [number, number][]; meta: unknown }[]
): { ring: [number, number][]; meta: unknown } | null {
    let best: { ring: [number, number][]; meta: unknown; area: number } | null = null
    for (const p of polygons) {
        if (!pointInPolygon(lng, lat, p.ring)) continue
        const area = ringArea(p.ring)
        if (!best || area < best.area) {
            best = { ...p, area }
        }
    }
    return best ? { ring: best.ring, meta: best.meta } : null
}
