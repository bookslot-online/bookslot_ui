const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

export type PhoneOrderInviteAccountStatus = "NONE" | "PHONE_ONLY" | "COMPLETE"

export type PhoneOrderInviteValidateResponse = {
    firstName: string | null
    lastName: string | null
    phoneMasked: string | null
    orderId: string | null
    accountStatus: PhoneOrderInviteAccountStatus
}

export type PhoneOrderInviteCompleteRequest = {
    token: string
    email: string
    password: string
    emailVerificationToken: string
    locale?: string
    language?: string
}

export type PhoneOrderInviteAuthResponse = {
    accessToken: string
    user?: {
        login: string
        email?: string | null
        firstName?: string | null
        lastName?: string | null
        phone?: string | null
    } | null
    newUser?: boolean
}

export class PhoneOrderInviteError extends Error {
    constructor(message: string) {
        super(message)
        this.name = "PhoneOrderInviteError"
    }
}

async function parseError(res: Response): Promise<PhoneOrderInviteError> {
    const data = await res.json().catch(() => null)
    const message =
        (typeof data?.message === "string" && data.message) ||
        (typeof data?.error === "string" && data.error) ||
        res.statusText ||
        "Request failed"
    return new PhoneOrderInviteError(message)
}

/** Validates an invite token without consuming it (pre-fills the complete-account page). */
export async function validatePhoneOrderInvite(token: string): Promise<PhoneOrderInviteValidateResponse> {
    const res = await fetch(
        `${API_BASE}/api/auth/phone-order-invite/validate?token=${encodeURIComponent(token)}`,
        { credentials: "include" }
    )
    if (!res.ok) throw await parseError(res)
    return res.json()
}

/** Completes a phone-only account: sets email + password, consumes the invite, signs the customer in. */
export async function completePhoneOrderInvite(
    payload: PhoneOrderInviteCompleteRequest
): Promise<PhoneOrderInviteAuthResponse> {
    const res = await fetch(`${API_BASE}/api/auth/phone-order-invite/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
    })
    if (!res.ok) throw await parseError(res)
    return res.json()
}
