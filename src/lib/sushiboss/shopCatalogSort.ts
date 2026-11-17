/** Matches {@code ShopCatalogSort} on the API. */
export type ShopCatalogSortId = "featured" | "price_asc" | "price_desc" | "rating_desc"

export const DEFAULT_CATALOG_SORT: ShopCatalogSortId = "featured"

export const CATALOG_SORT_OPTIONS: ShopCatalogSortId[] = [
    "featured",
    "price_asc",
    "price_desc",
    "rating_desc",
]
