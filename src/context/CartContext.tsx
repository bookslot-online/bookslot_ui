"use client"

import {
    createContext,
    useCallback,
    useContext,
    useLayoutEffect,
    useMemo,
    useState,
    type PropsWithChildren,
} from "react"
import { buildCartLineId, normalizeSelectedOptions } from "@/lib/sushiboss/cartLineId"
import { hydratePickupPromoCart } from "@/lib/sushiboss/cartPickupPromo"

export type CartLine = {
    /** Stable line key: product + normalized selected options. */
    id?: string
    productId: string
    quantity: number
    unitPriceCents: number
    nameSnapshot: string
    imagePath: string
    /** Legacy pickup-promo sets: promotional unit applies only for PICKUP fulfillment. */
    pickupPromo?: boolean
    pickupPriceCents?: number
    deliveryPriceCents?: number
    selectedOptions?: {
        groupId?: string
        optionProductId: string
        quantity?: number
        /** @deprecated Prefer `names` — kept for older carts. */
        optionNameSnapshot?: string
        names?: Record<string, string>
    }[]
}

type CartContextValue = {
    lines: CartLine[]
    cartHydrated: boolean
    addProduct: (line: Omit<CartLine, "quantity"> & { quantity?: number }) => void
    setQty: (lineId: string, quantity: number) => void
    changeQty: (lineId: string, delta: number) => void
    remove: (lineId: string) => void
    clear: () => void
    repriceLines: (updates: { lineId: string; unitPriceCents: number }[]) => void
    totalQuantity: number
}

const CartContext = createContext<CartContextValue | null>(null)

const CART_STORAGE_KEY = "sushiboss_cart_v1"

function isCartLine(x: unknown): x is CartLine {
    if (!x || typeof x !== "object") return false
    const o = x as Record<string, unknown>
    const selectedOptionsOk =
        o.selectedOptions === undefined ||
        (Array.isArray(o.selectedOptions) &&
            o.selectedOptions.every(opt => {
                if (!opt || typeof opt !== "object") return false
                const oo = opt as Record<string, unknown>
                return (
                    (oo.groupId === undefined || typeof oo.groupId === "string") &&
                    typeof oo.optionProductId === "string" &&
                    (oo.quantity === undefined || (typeof oo.quantity === "number" && Number.isFinite(oo.quantity) && oo.quantity > 0)) &&
                    (oo.optionNameSnapshot === undefined || typeof oo.optionNameSnapshot === "string") &&
                    (oo.names === undefined ||
                        (typeof oo.names === "object" &&
                            oo.names !== null &&
                            !Array.isArray(oo.names) &&
                            Object.values(oo.names as Record<string, unknown>).every(v => typeof v === "string")))
                )
            }))
    return (
        typeof o.id === "string" &&
        typeof o.productId === "string" &&
        typeof o.quantity === "number" &&
        Number.isFinite(o.quantity) &&
        o.quantity > 0 &&
        typeof o.unitPriceCents === "number" &&
        Number.isFinite(o.unitPriceCents) &&
        typeof o.nameSnapshot === "string" &&
        typeof o.imagePath === "string" &&
        selectedOptionsOk
    )
}

function readLinesFromStorage(): CartLine[] {
    if (typeof window === "undefined") return []
    try {
        const raw = localStorage.getItem(CART_STORAGE_KEY)
        if (!raw) return []
        const parsed = JSON.parse(raw) as unknown
        if (!Array.isArray(parsed)) return []
        const normalized = parsed.filter(isCartLine).map(l => ({
            ...l,
            id: l.id || buildCartLineId(l.productId, l.selectedOptions),
            selectedOptions: normalizeSelectedOptions(l.selectedOptions),
            quantity: Math.min(999, Math.floor(l.quantity)),
        }))
        return hydratePickupPromoCart(normalized)
    } catch {
        return []
    }
}

export function CartProvider({ children }: PropsWithChildren) {
    const [lines, setLines] = useState<CartLine[]>([])
    const [cartHydrated, setCartHydrated] = useState(false)

    useLayoutEffect(() => {
        setLines(readLinesFromStorage())
        setCartHydrated(true)
    }, [])

    useLayoutEffect(() => {
        if (!cartHydrated || typeof window === "undefined") return
        try {
            if (lines.length === 0) {
                localStorage.removeItem(CART_STORAGE_KEY)
            } else {
                localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines))
            }
        } catch {
            /* ignore quota / private mode */
        }
    }, [lines, cartHydrated])

    const addProduct = useCallback((payload: Omit<CartLine, "quantity"> & { quantity?: number }) => {
        const q = Math.min(999, Math.max(1, Math.floor(payload.quantity ?? 1)))
        const selectedOptions = normalizeSelectedOptions(payload.selectedOptions)
        const lineId = payload.id || buildCartLineId(payload.productId, selectedOptions)
        setLines(prev => {
            const i = prev.findIndex(l => l.id === lineId)
            if (i >= 0) {
                const next = [...prev]
                const nq = Math.min(999, next[i].quantity + q)
                next[i] = { ...next[i], quantity: nq }
                return next
            }
            return [...prev, { ...payload, id: lineId, selectedOptions, quantity: q }]
        })
    }, [])

    const setQty = useCallback((lineId: string, quantity: number) => {
        if (quantity <= 0) {
            setLines(prev => prev.filter(l => l.id !== lineId))
            return
        }
        const q = Math.min(999, Math.floor(quantity))
        setLines(prev => prev.map(l => (l.id === lineId ? { ...l, quantity: q } : l)))
    }, [])

    const changeQty = useCallback((lineId: string, delta: number) => {
        if (!Number.isFinite(delta) || delta === 0) return
        const step = Math.floor(delta)
        setLines(prev => {
            const i = prev.findIndex(l => l.id === lineId)
            if (i < 0) return prev
            const nextQty = prev[i].quantity + step
            if (nextQty <= 0) return prev.filter(l => l.id !== lineId)
            const next = [...prev]
            next[i] = { ...next[i], quantity: Math.min(999, nextQty) }
            return next
        })
    }, [])

    const remove = useCallback((lineId: string) => {
        setLines(prev => prev.filter(l => l.id !== lineId))
    }, [])

    const clear = useCallback(() => setLines([]), [])

    const repriceLines = useCallback((updates: { lineId: string; unitPriceCents: number }[]) => {
        if (updates.length === 0) return
        const byId = new Map(updates.map(u => [u.lineId, u.unitPriceCents]))
        setLines(prev =>
            prev.map(line => {
                const id = line.id
                if (!id) return line
                const next = byId.get(id)
                return next != null ? { ...line, unitPriceCents: next } : line
            })
        )
    }, [])

    const totalQuantity = useMemo(() => lines.reduce((s, l) => s + l.quantity, 0), [lines])

    const value = useMemo(
        () => ({ lines, cartHydrated, addProduct, setQty, changeQty, remove, clear, repriceLines, totalQuantity }),
        [lines, cartHydrated, addProduct, setQty, changeQty, remove, clear, repriceLines, totalQuantity]
    )

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
    const ctx = useContext(CartContext)
    if (!ctx) throw new Error("useCart must be used within CartProvider")
    return ctx
}
