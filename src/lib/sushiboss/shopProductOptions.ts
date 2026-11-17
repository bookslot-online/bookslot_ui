import type { ShopProductApi } from "@/lib/sushiboss/shopApi"

/** Wildcard marker used in `allowedExtraOptionProductIds` to allow every extra option. */
export const ALL_EXTRA_OPTIONS_WILDCARD = "*"

/** Category that contains selectable extra/option products. */
const EXTRA_OPTIONS_CATEGORY = "extras"

/**
 * Resolves a product's `allowedExtraOptionProductIds` to actual option products.
 * The `"*"` wildcard means "every active product in the extras category".
 */
export function resolveAllowedOptionProducts(
    allowedIds: string[] | undefined,
    catalog: ShopProductApi[]
): ShopProductApi[] {
    const ids = allowedIds ?? []
    if (ids.includes(ALL_EXTRA_OPTIONS_WILDCARD)) {
        return catalog.filter(p => p.active && p.category === EXTRA_OPTIONS_CATEGORY)
    }
    const byId = new Map(catalog.map(p => [p.id, p]))
    return ids
        .map(id => byId.get(id))
        .filter((x): x is ShopProductApi => Boolean(x))
}

/** Curated display order — garnish set first, then roll toppings, then packaging. */
export const SHOP_EXTRA_OPTION_GROUPS: { id: string; productIds: string[] }[] = [
    {
        id: "sushi_garnish_set",
        productIds: [
            "extra_sushiSetSidesCombo",
            "extra_holders",
            "extra_chopsticks",
            "extra_wasabi1",
            "extra_pickledGinger1",
            "extra_soySauce1",
            "extra_unagiSauce20gPlus",
        ],
    },
    {
        id: "roll_addons",
        productIds: [
            "extra_salmon20g",
            "extra_salmonTeriyaki20g",
            "extra_tuna20g",
            "extra_eel20g",
            "extra_shrimp20g",
            "extra_avocado20g",
            "extra_creamCheese20g",
        ],
    },
    { id: "packaging", productIds: ["extra_packaging"] },
]

export type ShopExtraOptionGroup = {
    id: string
    items: ShopProductApi[]
}

/** One card per image — drops duplicate SKUs that share the same product photo. */
function dedupeOptionsByImage(options: ShopProductApi[]): ShopProductApi[] {
    const seenImages = new Set<string>()
    return options.filter(option => {
        const key = option.imagePath?.trim() || option.id
        if (seenImages.has(key)) {
            return false
        }
        seenImages.add(key)
        return true
    })
}

/** Categories where staff quick-order should offer the standard extras catalog even if the product record omits allow-list ids. */
const STAFF_EXTRAS_WILDCARD_CATEGORIES = new Set(["rolls", "burgers", "fishDogs", "sets"])

/**
 * Resolves which extra options staff can pick in venue quick-order / add-items flows.
 * Falls back to the full extras catalog for common customizable categories.
 */
export function resolveStaffAllowedOptionIds(product: {
    category: string
    allowedExtraOptionProductIds?: string[]
}): string[] {
    const configured = product.allowedExtraOptionProductIds ?? []
    if (configured.length > 0) return configured
    if (STAFF_EXTRAS_WILDCARD_CATEGORIES.has(product.category)) {
        return [ALL_EXTRA_OPTIONS_WILDCARD]
    }
    return []
}

/** Puts roll toppings first — staff most often add salmon / eel / etc. during phone orders. */
const STAFF_GROUP_ORDER = ["roll_addons", "sushi_garnish_set", "packaging", "other"]

export function sortStaffExtraOptionGroups(groups: ShopExtraOptionGroup[]): ShopExtraOptionGroup[] {
    return [...groups].sort((a, b) => {
        const ai = STAFF_GROUP_ORDER.indexOf(a.id)
        const bi = STAFF_GROUP_ORDER.indexOf(b.id)
        return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
    })
}

export function buildShopExtraOptionGroups(options: ShopProductApi[]): ShopExtraOptionGroup[] {
    const deduped = dedupeOptionsByImage(options)
    const optionsById = new Map(deduped.map(o => [o.id, o]))
    const assigned = new Set<string>()
    const groups: ShopExtraOptionGroup[] = []

    for (const def of SHOP_EXTRA_OPTION_GROUPS) {
        const items = def.productIds
            .map(id => optionsById.get(id))
            .filter((x): x is ShopProductApi => {
                if (!x) return false
                assigned.add(x.id)
                return true
            })
        if (items.length > 0) {
            groups.push({ id: def.id, items })
        }
    }

    const ungrouped = deduped.filter(o => !assigned.has(o.id))
    if (ungrouped.length > 0) {
        groups.push({ id: "other", items: ungrouped })
    }

    return groups
}

export function optionGroupIdForProduct(optionProductId: string): string {
    const hit = SHOP_EXTRA_OPTION_GROUPS.find(g => g.productIds.includes(optionProductId))
    return hit?.id ?? "other"
}

export type ShopOptionGroupLabels = {
    sushi_garnish_set: string
    roll_addons: string
    packaging: string
    other: string
}

export function optionGroupLabel(groupId: string, labels: ShopOptionGroupLabels): string {
    if (groupId === "sushi_garnish_set") return labels.sushi_garnish_set
    if (groupId === "roll_addons") return labels.roll_addons
    if (groupId === "packaging") return labels.packaging
    return labels.other
}

/** Packaging is a one-shot add-on (one per box). Other extras can be stacked. */
export const SHOP_PACKAGING_OPTION_MAX_QUANTITY = 1
export const SHOP_OPTION_DEFAULT_MAX_QUANTITY = 10

/** Max selectable quantity for an option belonging to the given group id. */
export function maxOptionQuantityForGroup(groupId: string): number {
    return groupId === "packaging" ? SHOP_PACKAGING_OPTION_MAX_QUANTITY : SHOP_OPTION_DEFAULT_MAX_QUANTITY
}
