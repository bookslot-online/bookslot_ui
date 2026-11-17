import type { AuthTranslations } from "@/lib/i18n/types"

const ERROR_MESSAGE_MAP: Record<string, keyof AuthTranslations> = {
    "Invalid code": "emailVerificationInvalidCode",
    "Verification code expired": "emailVerificationCodeExpired",
    "Too many verification attempts": "emailVerificationTooManyAttempts",
    "Email is already in use": "emailTaken",
    "Email is unchanged": "emailUnchanged",
    "Invalid email format": "invalidEmail",
    "Failed to send verification email": "emailVerificationSendFailed",
    "Email does not match account": "emailTaken",
    "Email does not match verification session": "emailVerificationChallengeExpired",
    "Verification challenge not found": "emailVerificationChallengeExpired",
    "Verification challenge already used": "emailVerificationChallengeExpired",
    "Verification challenge expired": "emailVerificationChallengeExpired",
    "Authentication required": "emailVerificationAuthRequired",
    "Authentication required for email verification": "emailVerificationAuthRequired",
    "Resend cooldown active": "phoneVerificationResendInlineWait",
    "Too many send requests": "emailVerificationSendRateLimited",
}

export function resolveEmailVerificationError(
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

export function shouldPromptEmailVerificationResend(message: string | null | undefined): boolean {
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
