import type { CategoryId } from "@/components/sushiboss/CategoryRail"
import { ShopCategoryClient } from "@/components/sushiboss/ShopCategoryClient"
import { ShopPickupPromoClient } from "@/components/sushiboss/ShopPickupPromoClient"

const VALID: CategoryId[] = [
    "pickupPromo",
    "sets",
    "fishDogs",
    "rolls99",
    "rolls",
    "sushi",
    "burgers",
    "drinks",
    "extras",
]

function isCategoryId(v: string): v is CategoryId {
    return (VALID as string[]).includes(v)
}

export default async function ShopCategoryPage({ params }: { params: Promise<{ category: string }> }) {
    const { category: raw } = await params
    const category = isCategoryId(raw) ? raw : "sets"
    if (category === "pickupPromo") return <ShopPickupPromoClient />
    return <ShopCategoryClient category={category} />
}
