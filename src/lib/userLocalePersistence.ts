import type { Locale } from "@/lib/i18n/types"
import { showNotification } from "@/lib/ui/notifications"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"
const PERSISTED_LOCALE_KEY = "user_locale_persisted"
export const USER_LOCALE_RATE_LIMIT_STORAGE_KEY = "user_locale_update_rate_limit"

const RATE_LIMIT = {
    maxAttempts: 5,
    windowMs: 5 * 60 * 1000,
}

const DEBOUNCE_MS = 500
const NOTIFY_COOLDOWN_MS = 3000

export type PersistUserLocaleMessages = {
    localeChangeRateLimitExceeded: string
    localeChangeRateLimitTryAgain: string
    saveFailed?: string
}

interface RateLimitState {
    attempts: number[]
    lastNotifiedAt?: number
}

let debounceTimer: ReturnType<typeof setTimeout> | null = null
let persistInFlight: Promise<boolean> | null = null
let pendingLocale: Locale | null = null

function clearAuthCookie() {
    document.cookie = "at=; Path=/; Max-Age=0; SameSite=Lax"
}

function readRateLimitState(): RateLimitState {
    if (typeof window === "undefined") return { attempts: [] }
    const stored = localStorage.getItem(USER_LOCALE_RATE_LIMIT_STORAGE_KEY)
    return stored ? JSON.parse(stored) : { attempts: [] }
}

function writeRateLimitState(state: RateLimitState): void {
    if (typeof window === "undefined") return
    localStorage.setItem(USER_LOCALE_RATE_LIMIT_STORAGE_KEY, JSON.stringify(state))
}

export function getUserLocaleRateLimitStatus(): { allowed: boolean; remainingSeconds?: number } {
    if (typeof window === "undefined") return { allowed: true }

    const now = Date.now()
    const state = readRateLimitState()
    state.attempts = state.attempts.filter((timestamp) => now - timestamp < RATE_LIMIT.windowMs)

    if (state.attempts.length >= RATE_LIMIT.maxAttempts) {
        const oldestAttempt = Math.min(...state.attempts)
        const remainingSeconds = Math.ceil((RATE_LIMIT.windowMs - (now - oldestAttempt)) / 1000)
        writeRateLimitState(state)
        return { allowed: false, remainingSeconds }
    }

    writeRateLimitState(state)
    return { allowed: true }
}

export function recordUserLocaleRateLimitAttempt(): void {
    if (typeof window === "undefined") return

    const now = Date.now()
    const state = readRateLimitState()
    state.attempts = state.attempts.filter((timestamp) => now - timestamp < RATE_LIMIT.windowMs)
    state.attempts.push(now)
    writeRateLimitState(state)
}

export function notifyUserLocaleRateLimitExceeded(messages: PersistUserLocaleMessages): void {
    const status = getUserLocaleRateLimitStatus()
    if (status.allowed) return

    const now = Date.now()
    const state = readRateLimitState()
    if (state.lastNotifiedAt && now - state.lastNotifiedAt < NOTIFY_COOLDOWN_MS) {
        return
    }

    state.lastNotifiedAt = now
    writeRateLimitState(state)

    const minutes = Math.max(1, Math.ceil((status.remainingSeconds || RATE_LIMIT.windowMs / 1000) / 60))
    const message = `${messages.localeChangeRateLimitExceeded}. ${messages.localeChangeRateLimitTryAgain.replace("{minutes}", String(minutes))}`
    showNotification(message, "warning")
}

export function assertUserLocaleUpdateAllowed(messages?: PersistUserLocaleMessages): boolean {
    const status = getUserLocaleRateLimitStatus()
    if (status.allowed) return true
    if (messages) notifyUserLocaleRateLimitExceeded(messages)
    return false
}

/**
 * Whether the UI may switch language now.
 * Guests are always allowed; logged-in users respect the persist rate limit.
 */
export function canApplyUserLocaleChange(messages?: PersistUserLocaleMessages): boolean {
    if (typeof window === "undefined") return true
    if (!localStorage.getItem("auth_token")) return true
    return assertUserLocaleUpdateAllowed(messages)
}

export function getPersistedUserLocale(): Locale | null {
    if (typeof window === "undefined") return null
    return localStorage.getItem(PERSISTED_LOCALE_KEY) as Locale | null
}

async function persistUserLocaleNow(
    locale: Locale,
    messages?: PersistUserLocaleMessages
): Promise<boolean> {
    const token = localStorage.getItem("auth_token")
    if (!token) return false

    const persisted = getPersistedUserLocale()
    if (persisted === locale) return true

    if (persistInFlight) {
        return persistInFlight
    }

    if (!assertUserLocaleUpdateAllowed(messages)) {
        return false
    }

    recordUserLocaleRateLimitAttempt()

    persistInFlight = (async () => {
        try {
            const res = await fetch(`${API_BASE}/api/v1/users/me`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                credentials: "include",
                body: JSON.stringify({
                    locale,
                    parameters: { language: locale },
                }),
            })

            if (res.status === 401 || res.status === 403) {
                localStorage.removeItem("auth_token")
                localStorage.removeItem(PERSISTED_LOCALE_KEY)
                clearAuthCookie()
                window.dispatchEvent(new CustomEvent("auth:changed", { detail: { reason: "locale-unauthorized" } }))
                return false
            }

            if (!res.ok) {
                throw new Error(await res.text().catch(() => `HTTP ${res.status}`))
            }

            localStorage.setItem(PERSISTED_LOCALE_KEY, locale)
            window.dispatchEvent(new CustomEvent("auth:changed", { detail: { reason: "locale-updated" } }))
            return true
        } catch (error) {
            console.error("Failed to update user locale:", error, messages?.saveFailed)
            if (messages?.saveFailed) {
                showNotification(messages.saveFailed, "error")
            }
            return false
        } finally {
            persistInFlight = null
        }
    })()

    return persistInFlight
}

/**
 * Saves locale to the user profile (debounced, rate-limited, skips unchanged locale).
 */
export function persistUserLocale(locale: Locale, messages?: PersistUserLocaleMessages): void {
    if (typeof window === "undefined") return
    if (!localStorage.getItem("auth_token")) return

    if (getPersistedUserLocale() === locale) return

    if (!getUserLocaleRateLimitStatus().allowed) {
        if (messages) notifyUserLocaleRateLimitExceeded(messages)
        return
    }

    pendingLocale = locale

    if (debounceTimer) {
        clearTimeout(debounceTimer)
    }

    debounceTimer = setTimeout(() => {
        debounceTimer = null
        const localeToPersist = pendingLocale
        pendingLocale = null
        if (!localeToPersist) return
        void persistUserLocaleNow(localeToPersist, messages)
    }, DEBOUNCE_MS)
}

export function cancelPendingUserLocalePersist(): void {
    if (debounceTimer) {
        clearTimeout(debounceTimer)
        debounceTimer = null
    }
    pendingLocale = null
}

export function syncPersistedLocaleFromUser(locale: string | null | undefined): void {
    if (typeof window === "undefined" || !locale) return
    localStorage.setItem(PERSISTED_LOCALE_KEY, locale)
}
