import { useEffect, useMemo, useRef, useState } from "react"
import type { CartLine } from "@/context/CartContext"
import { collectUnresolvedCartOptionIds } from "@/lib/sushiboss/cartLineAddons"
import { fetchShopProduct } from "@/lib/sushiboss/shopApi"

export type CartAddonNamesState = {
    namesById: ReadonlyMap<string, Record<string, string>>
    pendingIds: ReadonlySet<string>
}

/**
 * Product-option extras (e.g. extra_salmon20g) are not in the public `extras` catalog listing —
 * only fetchable by product id. Loads localized `names` for cart lines missing them.
 */
export function useCartAddonNames(cityId: string, lines: CartLine[]): CartAddonNamesState {
    const unresolvedIds = useMemo(() => collectUnresolvedCartOptionIds(lines), [lines])
    const unresolvedKey = unresolvedIds.join(",")
    const [namesById, setNamesById] = useState<Map<string, Record<string, string>>>(() => new Map())
    const [pendingIds, setPendingIds] = useState<Set<string>>(() => new Set())
    const cacheRef = useRef<Map<string, Record<string, string>>>(new Map())

    useEffect(() => {
        if (!unresolvedKey || !cityId) {
            setPendingIds(new Set())
            return
        }
        const missing = unresolvedIds.filter(id => !cacheRef.current.has(id))
        if (missing.length === 0) {
            setPendingIds(new Set())
            return
        }

        let cancelled = false
        setPendingIds(new Set(missing))
        ;(async () => {
            const results = await Promise.all(
                missing.map(async id => {
                    try {
                        const product = await fetchShopProduct(id, cityId)
                        return product ? ([id, product.names] as const) : null
                    } catch {
                        return null
                    }
                })
            )
            if (cancelled) return
            const next = new Map(cacheRef.current)
            for (const entry of results) {
                if (entry) next.set(entry[0], entry[1])
            }
            cacheRef.current = next
            setNamesById(new Map(next))
            setPendingIds(new Set())
        })()
        return () => {
            cancelled = true
        }
    }, [cityId, unresolvedIds, unresolvedKey])

    return { namesById, pendingIds }
}
