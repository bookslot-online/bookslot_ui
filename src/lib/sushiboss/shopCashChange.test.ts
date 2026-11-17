import { describe, expect, it } from "vitest"
import { cashChangeDueCents, formatCzkCentsForInput, parseCzkInputToCents } from "./shopCashChange"

describe("parseCzkInputToCents", () => {
    it("parses whole and decimal crowns", () => {
        expect(parseCzkInputToCents("1000")).toBe(100_000)
        expect(parseCzkInputToCents("750,50")).toBe(75_050)
        expect(parseCzkInputToCents("")).toBeNull()
        expect(parseCzkInputToCents("abc")).toBeNull()
    })
})

describe("formatCzkCentsForInput", () => {
    it("formats whole and fractional crowns", () => {
        expect(formatCzkCentsForInput(105_000)).toBe("1050")
        expect(formatCzkCentsForInput(75_050)).toBe("750.50")
    })
})

describe("cashChangeDueCents", () => {
    it("returns non-negative change", () => {
        expect(cashChangeDueCents(100_000, 75_000)).toBe(25_000)
        expect(cashChangeDueCents(50_000, 75_000)).toBe(0)
    })
})
