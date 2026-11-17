import { describe, expect, it } from "vitest"
import { pickLocalized } from "@/lib/sushiboss/catalogLocale"
import { productDisplayName } from "@/lib/sushiboss/shopApi"
import { compositionItemLabel, parseDescriptionSides, sidesRows } from "@/lib/sushiboss/productSetContent"
import { render, screen } from "@testing-library/react"
import { SetProductContent } from "@/components/sushiboss/SetProductContent"
import { ProductDescriptionCopy } from "@/components/sushiboss/ProductDescriptionCopy"

describe("pickLocalized", () => {
    it("uses requested locale then en then cs", () => {
        const names = { uk: "Рол", en: "Roll", cs: "Roll cs" }
        expect(pickLocalized(names, "uk")).toBe("Рол")
        expect(pickLocalized(names, "de")).toBe("Roll")
        expect(pickLocalized({ cs: "Czech" }, "fr")).toBe("Czech")
        expect(pickLocalized({ "pt-BR": "BR" }, "pt-BR")).toBe("BR")
        expect(pickLocalized({}, "en")).toBeNull()
    })
})

describe("productDisplayName", () => {
    it("reads Mongo names and ignores missing UI catalogs", () => {
        expect(
            productDisplayName(
                {
                    id: "roll_philadelphia",
                    category: "rolls",
                    allCities: true,
                    names: { cs: "Roll Philadelphia", en: "Philadelphia roll", uk: "Рол Philadelphia" },
                    priceCents: 1,
                    imagePath: "/",
                    active: true,
                    sortOrder: 0,
                },
                "cs"
            )
        ).toBe("Roll Philadelphia")
        expect(
            productDisplayName(
                {
                    id: "extra_wasabi1",
                    category: "extras",
                    allCities: true,
                    names: { en: "Wasabi 1 pc", cs: "Wasabi 1 ks" },
                    priceCents: 1,
                    imagePath: "/",
                    active: true,
                    sortOrder: 0,
                },
                "de"
            )
        ).toBe("Wasabi 1 pc")
    })
})

describe("SetProductContent", () => {
    it("renders SKU, catalog key, gift prefix and stacked sides", () => {
        render(
            <SetProductContent
                locale="en"
                compositionTitle="Composition"
                setIncludedLabels={{
                    sides: "Sides",
                    rolls: "Rolls",
                    soy: "Soy sauce",
                    ginger: "Pickled ginger",
                    wasabi: "Wasabi",
                    giftPrefix: "Gift:",
                    pcs: { one: "pc", few: "pcs", other: "pcs" },
                }}
                content={{
                    items: [
                        {
                            productId: "roll_philadelphia",
                            quantity: 4,
                            names: { en: "Philadelphia roll" },
                        },
                        {
                            catalogKey: "lazyTuna",
                            gift: true,
                            names: { en: "Lazy tuna roll" },
                        },
                    ],
                    sides: { soy: 2, ginger: 2, wasabi: 1 },
                    pieceCount: 32,
                }}
            />
        )
        expect(screen.getByText("Philadelphia roll")).toBeInTheDocument()
        expect(screen.getByText("Gift: Lazy tuna roll")).toBeInTheDocument()
        expect(screen.getByText("Soy sauce")).toBeInTheDocument()
        expect(screen.getByText("Pickled ginger")).toBeInTheDocument()
        expect(screen.getByText("Wasabi")).toBeInTheDocument()
        expect(sidesRows({ soy: "Soy", ginger: "Ginger", wasabi: "Wasabi" }, { soy: 1, ginger: 0, wasabi: 3 })).toEqual([
            { key: "soy", name: "Soy", quantity: 1 },
            { key: "wasabi", name: "Wasabi", quantity: 3 },
        ])
        expect(compositionItemLabel({ names: { en: "X" } }, "cs")).toBe("X")
    })
})

const EN_SIDES_LABELS = {
    sides: "Sides",
    rolls: "Rolls",
    soy: "Soy sauce",
    ginger: "Pickled ginger",
    wasabi: "Wasabi",
    giftPrefix: "Gift:",
    pcs: { one: "pc", few: "pcs", other: "pcs" },
}

describe("parseDescriptionSides", () => {
    it("pulls soy/ginger/wasabi out of English, Czech and Ukrainian description lines", () => {
        expect(
            parseDescriptionSides(
                "Rice, nori, salmon\n\nSides: soy sauce - 1 pc, pickled ginger - 1 pc, wasabi - 1 pc"
            )
        ).toEqual({
            body: "Rice, nori, salmon",
            sides: { soy: 1, ginger: 1, wasabi: 1 },
        })
        expect(
            parseDescriptionSides("Rýže, nori\n\nPřílohy: sója-1ks, zázvor-1ks, wasabi-1ks")
        ).toEqual({
            body: "Rýže, nori",
            sides: { soy: 1, ginger: 1, wasabi: 1 },
        })
        expect(
            parseDescriptionSides(
                "Рис, норі\n\nДодатково: соєвий соус — 1 шт, маринований імбир — 1 шт, васабі — 1 шт"
            ).sides
        ).toEqual({ soy: 1, ginger: 1, wasabi: 1 })
    })
})

describe("ProductDescriptionCopy", () => {
    it("renders i18n-capitalized side names, never the lowercase source words", () => {
        const text = [
            "Rice, nori",
            "",
            "Sides: soy sauce - 1 pc, pickled ginger - 1 pc, wasabi - 1 pc",
        ].join("\n")
        render(
            <ProductDescriptionCopy
                locale="en"
                setIncludedLabels={EN_SIDES_LABELS}
                text={text}
            />
        )
        expect(screen.getByText("Rice, nori")).toBeInTheDocument()
        expect(screen.getByText("Soy sauce")).toBeInTheDocument()
        expect(screen.getByText("Pickled ginger")).toBeInTheDocument()
        expect(screen.getByText("Wasabi")).toBeInTheDocument()
        expect(screen.queryByText(/soy sauce/)).not.toBeInTheDocument()
        expect(screen.queryByText(/pickled ginger/)).not.toBeInTheDocument()
    })
})
