import type { AuthTranslations } from "@/lib/i18n/types"

const ERROR_MESSAGE_MAP: Record<string, keyof AuthTranslations> = {
    "Invalid code": "phoneVerificationInvalidCode",
    "Verification code expired": "phoneVerificationCodeExpired",
    "Too many verification attempts": "phoneVerificationTooManyAttempts",
    "Phone number is already in use": "phoneVerificationPhoneTaken",
    "Phone is unchanged": "phoneUnchanged",
    "Phone number does not match verification session": "phoneVerificationChallengeExpired",
    "Invalid phone number format. Use E.164, e.g. +420720510590": "phoneInvalidFormat",
    "Authentication required": "phoneVerificationAuthRequired",
    "Authentication required for phone verification": "phoneVerificationAuthRequired",
    "Resend cooldown active": "phoneVerificationResendInlineWait",
    "Too many send requests": "phoneVerificationSendRateLimited",
    "Verification challenge not found": "phoneVerificationChallengeExpired",
    "Verification challenge already used": "phoneVerificationChallengeExpired",
    "Verification challenge expired": "phoneVerificationChallengeExpired",
}

export function resolvePhoneVerificationError(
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

export function shouldPromptPhoneVerificationResend(message: string | null | undefined): boolean {
    if (!message?.trim()) return false
    const normalized = message.trim()
    return (
        normalized === "Too many verification attempts" ||
        normalized === "Verification challenge not found" ||
        normalized === "Verification challenge already used" ||
        normalized === "Verification challenge expired" ||
        normalized === "Verification code expired"
    )
}
