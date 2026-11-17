/** Browser language tag for Stripe Checkout fallback (server applies Stripe-supported mapping). */
export function browserDeviceLocale(): string {
    if (typeof navigator === "undefined") {
        return "en"
    }
    return navigator.language || navigator.languages?.[0] || "en"
}
