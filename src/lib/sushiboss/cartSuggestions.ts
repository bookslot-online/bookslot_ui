/** Catalog slug used in `/api/v1/shop/products?category=` */
export type SuggestionShopCategory =
    | "sets"
    | "rolls"
    | "fishDogs"
    | "sushi"
    | "burgers"
    | "drinks"
    | "extras"

/**
 * Map seeded product ids → API category (set_doubleFish → sets, fishDog_tuna → fishDogs, …).
 */
export function productIdToShopCategory(id: string): SuggestionShopCategory | null {
    if (id.startsWith("set_")) return "sets"
    if (id.startsWith("roll_")) return "rolls"
    if (id.startsWith("fishDog_")) return "fishDogs"
    if (id.startsWith("sushi_")) return "sushi"
    if (id.startsWith("burger_")) return "burgers"
    if (id.startsWith("drink_")) return "drinks"
    if (id.startsWith("extra_")) return "extras"
    return null
}

function hasFood(cats: Set<SuggestionShopCategory>): boolean {
    return (
        cats.has("sets") ||
        cats.has("rolls") ||
        cats.has("fishDogs") ||
        cats.has("sushi") ||
        cats.has("burgers")
    )
}

/**
 * Heuristic cross-sell: food → drinks + extras; drinks/extras only → sets + complement; etc.
 * Returns up to 3 category slugs to fetch for the suggestion rail.
 */
export function planSuggestionCategories(cartProductIds: string[]): SuggestionShopCategory[] {
    const cats = new Set<SuggestionShopCategory>()
    for (const id of cartProductIds) {
        const c = productIdToShopCategory(id)
        if (c) cats.add(c)
    }

    const out: SuggestionShopCategory[] = []
    const food = hasFood(cats)

    if (food) {
        // Keep both add-ons visible even if one item is already in cart.
        out.push("drinks", "extras")
        if (out.length === 0) {
            if (!cats.has("rolls")) out.push("rolls")
            else if (!cats.has("sushi")) out.push("sushi")
            else out.push("sets")
        }
    } else if (cats.has("drinks") || cats.has("extras")) {
        // If user picks a drink/extra, keep showing alternatives from same groups.
        out.push("drinks", "extras")
        if (!cats.has("sets")) out.push("sets")
        if (out.length < 3 && !cats.has("rolls")) out.push("rolls")
    } else {
        out.push("sets", "drinks")
    }

    return [...new Set(out)].slice(0, 3)
}
