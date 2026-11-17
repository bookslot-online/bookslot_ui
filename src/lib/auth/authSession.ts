import { isPasswordCredentialsEnabledInToken } from "@/lib/auth/passwordCredentials"
import { isProfileSetupCompleteInToken } from "@/lib/auth/profileCompletion"

export const AUTH_TOKEN_KEY = "auth_token"
export const ONBOARDING_TOKEN_KEY = "oauth_onboarding_token"

export function clearAuthCookie() {
    if (typeof document === "undefined") return
    document.cookie = "at=; Path=/; Max-Age=0; SameSite=Lax"
}

export function setAuthCookie(token: string, maxAgeSeconds = 36000) {
    if (typeof document === "undefined") return
    const secure = location.protocol === "https:" ? "; Secure" : ""
    document.cookie = `at=${token}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secure}`
}

/** OAuth onboarding before password, email and phone are confirmed — not a full session. */
export function setOnboardingSession(token: string) {
    if (typeof window === "undefined") return
    sessionStorage.setItem(ONBOARDING_TOKEN_KEY, token)
    localStorage.removeItem(AUTH_TOKEN_KEY)
    clearAuthCookie()
}

/** Full session after password + verified email/phone (or normal login/register). */
export function setFullAuthSession(token: string) {
    if (typeof window === "undefined") return
    sessionStorage.removeItem(ONBOARDING_TOKEN_KEY)
    localStorage.setItem(AUTH_TOKEN_KEY, token)
    setAuthCookie(token)
    window.dispatchEvent(new CustomEvent("auth:changed"))
}

export function clearAllAuthSessions() {
    if (typeof window === "undefined") return
    sessionStorage.removeItem(ONBOARDING_TOKEN_KEY)
    localStorage.removeItem(AUTH_TOKEN_KEY)
    clearAuthCookie()
}

export function isOnboardingSessionActive(): boolean {
    if (typeof window === "undefined") return false
    return Boolean(sessionStorage.getItem(ONBOARDING_TOKEN_KEY))
}

/** Bearer token for API calls during onboarding or full session. */
export function getBearerToken(): string | null {
    if (typeof window === "undefined") return null
    return localStorage.getItem(AUTH_TOKEN_KEY) || sessionStorage.getItem(ONBOARDING_TOKEN_KEY)
}

/** Only the persisted full-session token — used for "logged in" UI. */
export function getFullAuthToken(): string | null {
    if (typeof window === "undefined") return null
    return localStorage.getItem(AUTH_TOKEN_KEY)
}

export function isFullyAuthenticatedInToken(token: string | null | undefined): boolean {
    return Boolean(
        token &&
            isPasswordCredentialsEnabledInToken(token) &&
            isProfileSetupCompleteInToken(token)
    )
}

export function isFullyAuthenticated(): boolean {
    return isFullyAuthenticatedInToken(getFullAuthToken())
}

/**
 * Legacy or partial sessions in localStorage are moved back to onboarding storage.
 */
export function resolveOnboardingRedirectPath(token: string): "/auth/set-password" | "/auth/profile-setup" | null {
    if (isFullyAuthenticatedInToken(token)) return null
    if (!isPasswordCredentialsEnabledInToken(token)) return "/auth/set-password"
    return "/auth/profile-setup"
}

export function applyAuthSessionForToken(token: string): "full" | "onboarding" {
    if (isFullyAuthenticatedInToken(token)) {
        setFullAuthSession(token)
        return "full"
    }
    setOnboardingSession(token)
    return "onboarding"
}

export function normalizeIncompleteAuthState(): boolean {
    if (typeof window === "undefined") return false
    if (isOnboardingSessionActive()) return true

    const stored = localStorage.getItem(AUTH_TOKEN_KEY)
    if (!stored) return false

    if (isFullyAuthenticatedInToken(stored)) {
        return false
    }

    setOnboardingSession(stored)
    return true
}
