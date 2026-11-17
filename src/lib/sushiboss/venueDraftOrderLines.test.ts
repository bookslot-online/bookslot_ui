import { describe, expect, it } from "vitest"
import {
    addOrMergeVenueDraftLine,
    normalizeVenueDraftOptions,
    setVenueDraftOptionQuantity,
    toVenueOrderLineInput,
    venueDraftLinesSubtotalCents,
    venueDraftOptionsSignature,
    type VenueDraftOrderLine,
} from "@/lib/sushiboss/venueDraftOrderLines"
import type { ShopProductApi } from "@/lib/sushiboss/shopApi"

function line(partial: Partial<VenueDraftOrderLine> & Pick<VenueDraftOrderLine, "draftId" | "productId">): VenueDraftOrderLine {
    return {
        name: "Item",
        unitPriceCents: 1000,
        quantity: 1,
        allowedOptionIds: [],
        selectedOptions: [],
        ...partial,
    }
}

describe("normalizeVenueDraftOptions", () => {
    it("sorts and drops empty option ids", () => {
        expect(
            normalizeVenueDraftOptions([
                { groupId: "roll_addons", optionProductId: "b", quantity: 2 },
                { groupId: "packaging", optionProductId: "a", quantity: 1 },
                { optionProductId: "  ", quantity: 1 },
            ])
        ).toEqual([
            { groupId: "packaging", optionProductId: "a", quantity: 1 },
            { groupId: "roll_addons", optionProductId: "b", quantity: 2 },
        ])
    })
})

describe("addOrMergeVenueDraftLine", () => {
    it("merges when product and options match", () => {
        const initial = [
            line({
                draftId: "1",
                productId: "set_a",
                selectedOptions: [{ groupId: "packaging", optionProductId: "extra_packaging", quantity: 1 }],
            }),
        ]
        const next = addOrMergeVenueDraftLine(initial, {
            productId: "set_a",
            name: "Set A",
            unitPriceCents: 1000,
            selectedOptions: [{ groupId: "packaging", optionProductId: "extra_packaging", quantity: 1 }],
        })
        expect(next).toHaveLength(1)
        expect(next[0]?.quantity).toBe(2)
        expect(next[0]?.draftId).toBe("1")
    })

    it("creates a separate line when options differ", () => {
        const initial = [line({ draftId: "1", productId: "set_a" })]
        const next = addOrMergeVenueDraftLine(initial, {
            productId: "set_a",
            name: "Set A",
            unitPriceCents: 1000,
            selectedOptions: [{ groupId: "packaging", optionProductId: "extra_packaging", quantity: 1 }],
        })
        expect(next).toHaveLength(2)
        expect(next[0]?.quantity).toBe(1)
        expect(next[1]?.quantity).toBe(1)
        expect(next[0]?.draftId).not.toBe(next[1]?.draftId)
    })
})

describe("setVenueDraftOptionQuantity", () => {
    it("does not auto-merge after option edits", () => {
        const initial = [
            line({ draftId: "plain", productId: "set_a" }),
            line({
                draftId: "with-pack",
                productId: "set_a",
                selectedOptions: [{ groupId: "packaging", optionProductId: "extra_packaging", quantity: 1 }],
            }),
        ]
        const next = setVenueDraftOptionQuantity(initial, "with-pack", "extra_packaging", "packaging", 0)
        expect(next).toHaveLength(2)
        expect(venueDraftOptionsSignature(next[0]?.selectedOptions)).toBe(
            venueDraftOptionsSignature(next[1]?.selectedOptions)
        )
    })
})

describe("pricing and payload", () => {
    it("includes option deltas in subtotal and maps to API input", () => {
        const lines = [
            line({
                draftId: "1",
                productId: "set_a",
                unitPriceCents: 1000,
                quantity: 2,
                selectedOptions: [{ groupId: "packaging", optionProductId: "extra_packaging", quantity: 1 }],
            }),
        ]
        const catalog = new Map<string, ShopProductApi>([
            [
                "extra_packaging",
                {
                    id: "extra_packaging",
                    category: "extras",
                    allCities: true,
                    active: true,
                    priceCents: 50,
                    sortOrder: 0,
                    imagePath: "",
                    names: { uk: "Pack", en: "Pack", cs: "Pack" },
                },
            ],
        ])
        expect(venueDraftLinesSubtotalCents(lines, catalog)).toBe(1000 * 2 + 50 * 1 * 2)
        expect(toVenueOrderLineInput(lines[0]!)).toEqual({
            productId: "set_a",
            quantity: 2,
            selectedOptions: [
                { groupId: "packaging", optionProductId: "extra_packaging", quantity: 1 },
            ],
        })
    })
})
