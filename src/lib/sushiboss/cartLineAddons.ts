import type { CartLine } from "@/context/CartContext"
import { pickLocalized } from "@/lib/sushiboss/catalogLocale"

export type CartSelectedOption = NonNullable<CartLine["selectedOptions"]>[number]

export function cartLineHasAddons(line: CartLine): boolean {
    return (line.selectedOptions?.length ?? 0) > 0
}

function optionHasStoredNames(option: CartSelectedOption): boolean {
    return Boolean(option.names && Object.keys(option.names).length > 0)
}

export function collectUnresolvedCartOptionIds(lines: CartLine[]): string[] {
    const ids = new Set<string>()
    for (const line of lines) {
        for (const option of line.selectedOptions ?? []) {
            if (!optionHasStoredNames(option)) {
                ids.add(option.optionProductId)
            }
        }
    }
    return [...ids]
}

export function cartLineAddonQuantity(option: CartSelectedOption): number {
    return Math.max(1, Math.floor(option.quantity ?? 1))
}

export function formatCartLineAddonName(
    option: CartSelectedOption,
    locale: string,
    fetchedNamesById?: ReadonlyMap<string, Record<string, string>>
): string {
    return (
        pickLocalized(option.names, locale) ||
        pickLocalized(fetchedNamesById?.get(option.optionProductId), locale) ||
        option.optionNameSnapshot?.trim() ||
        option.optionProductId
    )
}

/** @deprecated Use formatCartLineAddonName + cartLineAddonQuantity */
export function formatCartLineAddonLabel(
    option: CartSelectedOption,
    locale: string,
    fetchedNamesById?: ReadonlyMap<string, Record<string, string>>
): string {
    const name = formatCartLineAddonName(option, locale, fetchedNamesById)
    const qty = cartLineAddonQuantity(option)
    return qty > 1 ? `${name} ×${qty}` : name
}
