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

export function isProfileSetupCompleteInToken(token: string | null | undefined): boolean {
    if (!token) return false
    const payload = decodeJwtPayload(token)
    if (!payload) return false
    const flag = payload.profileSetupComplete
    if (typeof flag === "boolean") return flag
    if (flag === "true") return true
    return false
}

export type MeUserProfileStatus = {
    profileSetupComplete?: boolean
    phone?: string | null
}

export function isProfileSetupCompleteForUser(me: MeUserProfileStatus | null | undefined): boolean {
    if (me?.profileSetupComplete === true) return true
    if (me?.profileSetupComplete === false) return false
    return typeof me?.phone === "string" && me.phone.trim().length > 0
}
