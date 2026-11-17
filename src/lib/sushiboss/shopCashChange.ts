/** Parse a CZK amount typed by the user (whole crowns or with decimal) into minor units. */
export function parseCzkInputToCents(raw: string): number | null {
    const normalized = raw.trim().replace(/\s/g, "").replace(",", ".")
    if (!normalized) return null
    if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null
    const value = Number(normalized)
    if (!Number.isFinite(value) || value <= 0) return null
    return Math.round(value * 100)
}

export function cashChangeDueCents(tenderedCents: number, totalCents: number): number {
    return Math.max(0, tenderedCents - totalCents)
}

/** Whole crowns (or with decimals) for cash input fields. */
export function formatCzkCentsForInput(cents: number): string {
    const whole = Math.floor(cents / 100)
    const frac = cents % 100
    if (frac === 0) return String(whole)
    return `${whole}.${String(frac).padStart(2, "0")}`
}
