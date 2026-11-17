import { describe, expect, it } from "vitest"
import { formatCartLineAddonName, cartLineAddonQuantity } from "@/lib/sushiboss/cartLineAddons"
import { selectedOptionsToQuantityMap } from "@/lib/sushiboss/cartLineId"

describe("formatCartLineAddonName", () => {
    it("uses localized names map for the active locale", () => {
        const label = formatCartLineAddonName(
            {
                optionProductId: "extra_salmon20g",
                quantity: 2,
                names: {
                    uk: "Лосось 20 г",
                    en: "Salmon 20 g",
                },
            },
            "uk"
        )
        expect(label).toBe("Лосось 20 г")
        expect(cartLineAddonQuantity({ optionProductId: "extra_salmon20g", quantity: 2 })).toBe(2)
    })
})

describe("selectedOptionsToQuantityMap", () => {
    it("maps option ids to quantities for product page restore", () => {
        expect(
            selectedOptionsToQuantityMap([
                { optionProductId: "extra_salmon20g", quantity: 2, groupId: "roll_addons" },
                { optionProductId: "extra_holders", quantity: 1, groupId: "packaging" },
            ])
        ).toEqual({
            extra_salmon20g: 2,
            extra_holders: 1,
        })
    })
})
