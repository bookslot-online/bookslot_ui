import type { CartLine } from "@/context/CartContext"

export type CartSelectedOptionInput = NonNullable<CartLine["selectedOptions"]>[number]

export function normalizeSelectedOptions(
    selectedOptions: CartLine["selectedOptions"] | undefined
): NonNullable<CartLine["selectedOptions"]> {
    const list = (selectedOptions ?? []).map(o => ({
        groupId: o.groupId?.trim() || undefined,
        optionProductId: o.optionProductId.trim(),
        quantity: Math.max(1, Math.floor(o.quantity ?? 1)),
        optionNameSnapshot: o.optionNameSnapshot?.trim() || undefined,
        names: o.names && Object.keys(o.names).length > 0 ? o.names : undefined,
    }))
    list.sort((a, b) => {
        const ga = a.groupId ?? ""
        const gb = b.groupId ?? ""
        if (ga !== gb) return ga.localeCompare(gb)
        if (a.optionProductId !== b.optionProductId) return a.optionProductId.localeCompare(b.optionProductId)
        return a.quantity - b.quantity
    })
    return list
}

export function buildCartLineId(productId: string, selectedOptions: CartLine["selectedOptions"] | undefined): string {
    const norm = normalizeSelectedOptions(selectedOptions)
    return `${productId}::${JSON.stringify(norm)}`
}

export function resolveCartLineId(line: CartLine): string {
    return line.id ?? buildCartLineId(line.productId, line.selectedOptions)
}

export function selectedOptionsToQuantityMap(
    selectedOptions: CartLine["selectedOptions"] | undefined
): Record<string, number> {
    const map: Record<string, number> = {}
    for (const option of normalizeSelectedOptions(selectedOptions)) {
        map[option.optionProductId] = option.quantity ?? 1
    }
    return map
}

export function shopProductHref(productId: string, cartLineId?: string): string {
    const base = `/shop/product/${encodeURIComponent(productId)}`
    if (!cartLineId) return base
    return `${base}?cartLine=${encodeURIComponent(cartLineId)}`
}
