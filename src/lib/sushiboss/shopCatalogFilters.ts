/** Matches {@code ShopProductFilterCategory} on the API. */
export type ShopCatalogFilterId =
    | "sets_0_5_kg"
    | "sets_1_kg"
    | "sets_1_5_2_kg"
    | "sets_baked"
    | "rolls_philadelphia"
    | "rolls_california"
    | "rolls_baked"
    | "rolls_tempura"
    | "rolls_maki"
    | "rolls_futomaki"

export const SET_CATALOG_FILTERS: ShopCatalogFilterId[] = [
    "sets_0_5_kg",
    "sets_1_kg",
    "sets_1_5_2_kg",
    "sets_baked",
]

export const ROLL_CATALOG_FILTERS: ShopCatalogFilterId[] = [
    "rolls_philadelphia",
    "rolls_california",
    "rolls_baked",
    "rolls_tempura",
    "rolls_maki",
    "rolls_futomaki",
]

export function catalogFiltersForCategory(category: string): ShopCatalogFilterId[] {
    if (category === "sets") return SET_CATALOG_FILTERS
    if (category === "rolls") return ROLL_CATALOG_FILTERS
    if (category === "rolls99" || category === "pickupPromo") return []
    return []
}
