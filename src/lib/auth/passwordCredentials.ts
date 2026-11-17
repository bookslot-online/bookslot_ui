function decodeJwtPayload(token: string): Record<string, unknown> | null {
    try {
        const parts = token.split(".")
        if (parts.length !== 3) return null
        const decoded = atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"))
        return JSON.parse(decoded) as Record<string, unknown>
    } catch {
        return null
    }
}

export function isPasswordCredentialsEnabledInToken(token: string | null | undefined): boolean {
    if (!token) return false
    const payload = decodeJwtPayload(token)
    if (!payload) return false
    const flag = payload.passwordCredentialsEnabled
    if (typeof flag === "boolean") return flag
    if (flag === "true") return true
    return false
}

export type MeUserPasswordStatus = {
    passwordCredentialsEnabled?: boolean
}

export function isPasswordCredentialsEnabledForUser(me: MeUserPasswordStatus | null | undefined): boolean {
    return Boolean(me?.passwordCredentialsEnabled)
}
