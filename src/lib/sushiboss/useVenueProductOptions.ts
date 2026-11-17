import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { fetchProductOptions, type ShopProductApi } from "@/lib/sushiboss/shopApi"

/** Lazy-loads allowed extra products per base menu item (extras are not in the category catalog). */
export function useVenueProductOptions(cityId: string, productIds: string[]) {
    const [optionsByProductId, setOptionsByProductId] = useState<Record<string, ShopProductApi[]>>({})
    const [loadingIds, setLoadingIds] = useState<Set<string>>(() => new Set())
    const cacheRef = useRef<Record<string, ShopProductApi[]>>({})
    const inflight = useRef(new Set<string>())

    const productIdsKey = useMemo(
        () => [...new Set(productIds.map(id => id.trim()).filter(Boolean))].sort().join(","),
        [productIds]
    )

    const loadOptions = useCallback(
        async (productId: string) => {
            const id = productId.trim()
            if (!id || inflight.current.has(id) || cacheRef.current[id]) return
            inflight.current.add(id)
            setLoadingIds(prev => new Set(prev).add(id))
            try {
                const options = await fetchProductOptions(id, cityId)
                cacheRef.current[id] = options
                setOptionsByProductId(prev => ({ ...prev, [id]: options }))
            } catch {
                cacheRef.current[id] = []
                setOptionsByProductId(prev => ({ ...prev, [id]: [] }))
            } finally {
                inflight.current.delete(id)
                setLoadingIds(prev => {
                    const next = new Set(prev)
                    next.delete(id)
                    return next
                })
            }
        },
        [cityId]
    )

    useEffect(() => {
        if (!productIdsKey) return
        for (const productId of productIdsKey.split(",")) {
            void loadOptions(productId)
        }
    }, [loadOptions, productIdsKey])

    const isLoading = useCallback((productId: string) => loadingIds.has(productId), [loadingIds])

    return { optionsByProductId, loadOptions, isLoading }
}
