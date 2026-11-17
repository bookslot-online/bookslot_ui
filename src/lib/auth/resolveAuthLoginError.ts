import type { AuthTranslations } from "@/lib/i18n/types"

/**
 * Maps English backend login error messages to translated auth keys.
 * The backend returns English `message` strings; the UI must never show them raw.
 */
const LOGIN_ERROR_MESSAGE_MAP: Record<string, keyof AuthTranslations> = {
    "Invalid email/username or password": "invalidCredentials",
    "Invalid credentials": "invalidCredentials",
    "Invalid email or password": "invalidCredentials",
    "Invalid username or password": "invalidCredentials",
    "Bad credentials": "invalidCredentials",
}

/**
 * Resolves a backend login error message to a translated string.
 * Falls back to `invalidCredentials` for unrecognized auth failures
 * (so the user never sees a raw English backend message), and finally
 * to `fallback` when there is no message at all.
 */
export function resolveAuthLoginError(
    message: string | null | undefined,
    t: AuthTranslations,
    fallback: string,
): string {
    if (!message?.trim()) return fallback
    const normalized = message.trim()
    const key = LOGIN_ERROR_MESSAGE_MAP[normalized]
    if (key && t[key]) {
        return t[key] as string
    }
    return fallback
}
