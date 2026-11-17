import type { CategoryId } from "@/components/sushiboss/CategoryRail"
import { PICKUP_PROMO_SET_FILTER } from "@/lib/sushiboss/shopPickupPromo"
import { ROLLS_PROMO_99_FILTER } from "@/lib/sushiboss/shopRollsPromo99"

export function shopCategoryApiSlug(category: CategoryId): string {
    if (category === "rolls99") return "rolls"
    if (category === "pickupPromo") return "sets"
    return category
}

export function shopCategoryFixedFilter(category: CategoryId): string | null {
    if (category === "rolls99") return ROLLS_PROMO_99_FILTER
    if (category === "pickupPromo") return PICKUP_PROMO_SET_FILTER
    return null
}
