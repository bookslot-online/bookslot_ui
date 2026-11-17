export function userHasVerifiedPhone(phone?: string | null): boolean {
    return typeof phone === "string" && phone.trim().length > 0
}
