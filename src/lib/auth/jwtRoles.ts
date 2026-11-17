/** Read roles from JWT payload without verification (routing hints only; not a security gate). */
export function decodeJwtRoles(token: string | undefined | null): string[] {
    if (!token) return []
    try {
        const part = token.split(".")[1]
        if (!part) return []
        const b64 = part.replace(/-/g, "+").replace(/_/g, "/")
        const pad = b64.length % 4
        const padded = b64 + (pad === 0 ? "" : "=".repeat(4 - pad))
        const json = atob(padded)
        const payload = JSON.parse(json) as { roles?: unknown }
        const r = payload.roles
        return Array.isArray(r) ? r.map(String) : []
    } catch {
        return []
    }
}

function normalizeRole(role: string): string {
    const normalized = String(role || "")
        .trim()
        .toUpperCase()
        .replace(/-/g, "_")
    return normalized.startsWith("ROLE_") ? normalized.slice(5) : normalized
}

export function hasAnyRole(roles: string[], needed: string[]): boolean {
    const set = new Set(roles.map(normalizeRole))
    return needed.map(normalizeRole).some((n) => set.has(n))
}
