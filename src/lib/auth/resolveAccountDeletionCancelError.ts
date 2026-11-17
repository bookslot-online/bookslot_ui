import type { AuthTranslations } from "@/lib/i18n/types"

const ERROR_MESSAGE_MAP: Record<string, keyof AuthTranslations> = {
    "Invalid or expired cancellation link": "cancelAccountDeletionFailed",
    "Token is required": "invalidTokenDescription",
    "Account is not scheduled for deletion": "cancelAccountDeletionFailed",
}

export function resolveAccountDeletionCancelError(
    message: string | null | undefined,
    t: AuthTranslations,
    fallback: string,
): string {
    if (!message?.trim()) return fallback
    const normalized = message.trim()
    const key = ERROR_MESSAGE_MAP[normalized]
    if (key && t[key]) {
        return t[key] as string
    }
    return fallback
}
