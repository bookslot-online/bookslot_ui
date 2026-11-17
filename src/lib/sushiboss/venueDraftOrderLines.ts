import type { ShopProductApi } from "@/lib/sushiboss/shopApi"
import type { VenueOrderLineInput } from "@/lib/sushiboss/shopVenueOrderActions"

export type VenueDraftSelectedOption = {
    groupId: string
    optionProductId: string
    quantity: number
}

export type VenueDraftOrderLine = {
    draftId: string
    productId: string
    name: string
    unitPriceCents: number
    quantity: number
    allowedOptionIds: string[]
    selectedOptions: VenueDraftSelectedOption[]
}

export function normalizeVenueDraftOptions(
    selectedOptions: Array<{
        groupId?: string
        optionProductId: string
        quantity?: number
    }> | undefined
): VenueDraftSelectedOption[] {
    const list = (selectedOptions ?? [])
        .map(o => ({
            groupId: o.groupId?.trim() || "other",
            optionProductId: o.optionProductId.trim(),
            quantity: Math.max(1, Math.floor(o.quantity ?? 1)),
        }))
        .filter(o => o.optionProductId.length > 0)
    list.sort((a, b) => {
        if (a.groupId !== b.groupId) return a.groupId.localeCompare(b.groupId)
        if (a.optionProductId !== b.optionProductId) {
            return a.optionProductId.localeCompare(b.optionProductId)
        }
        return a.quantity - b.quantity
    })
    return list
}

export function venueDraftOptionsSignature(
    selectedOptions: VenueDraftSelectedOption[] | undefined
): string {
    return JSON.stringify(normalizeVenueDraftOptions(selectedOptions))
}

export function createVenueDraftId(): string {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID()
    }
    return `draft-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function createVenueDraftLine(input: {
    productId: string
    name: string
    unitPriceCents: number
    allowedOptionIds?: string[]
    selectedOptions?: VenueDraftSelectedOption[]
    quantity?: number
}): VenueDraftOrderLine {
    return {
        draftId: createVenueDraftId(),
        productId: input.productId,
        name: input.name,
        unitPriceCents: input.unitPriceCents,
        quantity: Math.max(1, Math.floor(input.quantity ?? 1)),
        allowedOptionIds: input.allowedOptionIds ?? [],
        selectedOptions: normalizeVenueDraftOptions(input.selectedOptions),
    }
}

/** Merge into an existing line when product + options match; otherwise append a new line. */
export function addOrMergeVenueDraftLine(
    lines: VenueDraftOrderLine[],
    incoming: {
        productId: string
        name: string
        unitPriceCents: number
        allowedOptionIds?: string[]
        selectedOptions?: VenueDraftSelectedOption[]
        quantity?: number
    }
): VenueDraftOrderLine[] {
    const selectedOptions = normalizeVenueDraftOptions(incoming.selectedOptions)
    const signature = venueDraftOptionsSignature(selectedOptions)
    const qty = Math.max(1, Math.floor(incoming.quantity ?? 1))
    const existing = lines.find(
        line =>
            line.productId === incoming.productId &&
            venueDraftOptionsSignature(line.selectedOptions) === signature
    )
    if (existing) {
        return lines.map(line =>
            line.draftId === existing.draftId
                ? { ...line, quantity: line.quantity + qty }
                : line
        )
    }
    return [
        ...lines,
        createVenueDraftLine({
            ...incoming,
            selectedOptions,
            quantity: qty,
        }),
    ]
}

export function changeVenueDraftQty(
    lines: VenueDraftOrderLine[],
    draftId: string,
    delta: number
): VenueDraftOrderLine[] {
    return lines
        .map(line =>
            line.draftId === draftId
                ? { ...line, quantity: Math.max(0, line.quantity + delta) }
                : line
        )
        .filter(line => line.quantity > 0)
}

export function removeVenueDraftLine(
    lines: VenueDraftOrderLine[],
    draftId: string
): VenueDraftOrderLine[] {
    return lines.filter(line => line.draftId !== draftId)
}

export function setVenueDraftOptionQuantity(
    lines: VenueDraftOrderLine[],
    draftId: string,
    optionProductId: string,
    groupId: string,
    quantity: number
): VenueDraftOrderLine[] {
    return lines.map(line => {
        if (line.draftId !== draftId) return line
        const without = line.selectedOptions.filter(o => o.optionProductId !== optionProductId)
        if (quantity <= 0) {
            return { ...line, selectedOptions: without }
        }
        return {
            ...line,
            selectedOptions: normalizeVenueDraftOptions([
                ...without,
                { groupId, optionProductId, quantity },
            ]),
        }
    })
}

export function venueDraftLineOptionsDeltaCents(
    line: VenueDraftOrderLine,
    optionProductsById: Map<string, ShopProductApi>
): number {
    return line.selectedOptions.reduce((sum, option) => {
        const product = optionProductsById.get(option.optionProductId)
        if (!product) return sum
        return sum + product.priceCents * option.quantity * line.quantity
    }, 0)
}

export function venueDraftLinesSubtotalCents(
    lines: VenueDraftOrderLine[],
    optionProductsById: Map<string, ShopProductApi>
): number {
    return lines.reduce((sum, line) => {
        return sum + line.unitPriceCents * line.quantity + venueDraftLineOptionsDeltaCents(line, optionProductsById)
    }, 0)
}

export function venueDraftLineTotalCents(
    line: VenueDraftOrderLine,
    optionProductsById: Map<string, ShopProductApi>
): number {
    return line.unitPriceCents * line.quantity + venueDraftLineOptionsDeltaCents(line, optionProductsById)
}

export function toVenueOrderLineInput(line: VenueDraftOrderLine): VenueOrderLineInput {
    const selectedOptions = normalizeVenueDraftOptions(line.selectedOptions)
    return {
        productId: line.productId,
        quantity: line.quantity,
        selectedOptions:
            selectedOptions.length > 0
                ? selectedOptions.map(o => ({
                      groupId: o.groupId,
                      optionProductId: o.optionProductId,
                      quantity: o.quantity,
                  }))
                : undefined,
    }
}
