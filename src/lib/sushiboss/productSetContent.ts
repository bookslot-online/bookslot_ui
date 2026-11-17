import { pickLocalized } from "@/lib/sushiboss/catalogLocale"
import type { ShopProductApi, ShopSetCompositionItemApi } from "@/lib/sushiboss/shopApi"

export type ShopProductSetContent = {
    items: ShopSetCompositionItemApi[]
    chopsticksCount?: number | null
    sides?: { soy: number; ginger: number; wasabi: number } | null
    pieceCount?: number | null
}

export function resolveProductContent(product: ShopProductApi): ShopProductSetContent | null {
    const content = product.setContent
    if (!content?.items?.length) return null
    return {
        items: content.items,
        chopsticksCount: content.chopsticksCount,
        sides: content.sides,
        pieceCount: content.pieceCount,
    }
}

export function compositionItemLabel(item: ShopSetCompositionItemApi, locale: string): string {
    return pickLocalized(item.names, locale) || item.catalogKey || item.productId || ""
}

export function sidesRows(
    labels: { soy: string; ginger: string; wasabi: string },
    sides: { soy: number; ginger: number; wasabi: number }
): { key: "soy" | "ginger" | "wasabi"; name: string; quantity: number }[] {
    return [
        { key: "soy" as const, name: labels.soy, quantity: sides.soy },
        { key: "ginger" as const, name: labels.ginger, quantity: sides.ginger },
        { key: "wasabi" as const, name: labels.wasabi, quantity: sides.wasabi },
    ].filter(row => row.quantity > 0)
}

const SIDES_HEADING_RE =
    /^(Sides|Přílohy|Beilagen|Додатково|Accompagnements|Acompañamientos|Acompanhamentos|Guarniciones|Dodatki|К сету)\s*:/i

function foldSideKey(value: string): string {
    return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
}

export function classifySideName(name: string): "soy" | "ginger" | "wasabi" | null {
    const folded = foldSideKey(name)
    if (/soj|soy|shoyu|соев|соєв/.test(folded)) return "soy"
    if (/ginger|zazvor|imbir|ingwer|gingembre|jengibre|gengibre|имбир|імбир/.test(folded)) return "ginger"
    if (/wasabi|васаб/.test(folded)) return "wasabi"
    return null
}

export function parseDescriptionSides(text: string): {
    body: string
    sides: { soy: number; ginger: number; wasabi: number } | null
} {
    const trimmed = text.trim()
    const lines = trimmed.split(/\r?\n/)
    let sidesAt = -1
    for (let i = lines.length - 1; i >= 0; i--) {
        if (SIDES_HEADING_RE.test(lines[i].trim())) {
            sidesAt = i
            break
        }
    }
    if (sidesAt < 0) {
        return { body: trimmed, sides: null }
    }
    const line = lines[sidesAt].trim()
    const body = lines.slice(0, sidesAt).join("\n").trim()
    const after = line.replace(/^[^:]+:\s*/, "")
    const parts = after
        .split(",")
        .map(part => part.trim())
        .filter(Boolean)
    const sides = { soy: 0, ginger: 0, wasabi: 0 }
    let matched = false
    for (const part of parts) {
        const qtyMatch = part.match(/(\d+)\s*(?:ks|шт|pcs?|stk|uds|un|szt)?\s*$/i)
        const quantity = qtyMatch ? Number(qtyMatch[1]) : 1
        const name = (qtyMatch ? part.slice(0, qtyMatch.index) : part).replace(/[\s\-–—]+$/g, "").trim()
        const key = classifySideName(name || part)
        if (!key) continue
        sides[key] = quantity
        matched = true
    }
    if (!matched) {
        return { body: trimmed, sides: null }
    }
    return { body, sides }
}

export function capitalizeIncludedLineText(text: string, locale: string): string {
    const trimmed = text.trim()
    if (!trimmed) return trimmed
    const [first, ...rest] = [...trimmed]
    if (!first) return trimmed
    return first.toLocaleUpperCase(locale) + rest.join("")
}
