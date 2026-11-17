import { fetchJSON } from "@/lib/api"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

export type DeliveryAddressPayload = {
    line1: string
    line2: string
    city: string
    postalCode: string
    country: string
    note: string
    /** Set via Google Places when the customer picks an address from search. */
    latitude?: number | null
    longitude?: number | null
    placeId?: string | null
}

export type DeliveryAddressEntryApi = DeliveryAddressPayload & {
    id: string
    lastUsedAt?: string | null
    primary?: boolean
}

export type DeliveryAddressBookApi = {
    profileAddress: DeliveryAddressPayload | null
    recentAddresses: DeliveryAddressEntryApi[]
}

export function emptyDeliveryAddress(): DeliveryAddressPayload {
    return {
        line1: "",
        line2: "",
        city: "",
        postalCode: "",
        country: "CZ",
        note: "",
    }
}

export function normalizeDeliveryPayload(raw: Partial<DeliveryAddressPayload> | null | undefined): DeliveryAddressPayload {
    const b = emptyDeliveryAddress()
    if (!raw) return b
    return {
        line1: typeof raw.line1 === "string" ? raw.line1 : "",
        line2: typeof raw.line2 === "string" ? raw.line2 : "",
        city: typeof raw.city === "string" ? raw.city : "",
        postalCode: typeof raw.postalCode === "string" ? raw.postalCode : "",
        country:
            typeof raw.country === "string" && raw.country.trim().length > 0 ? raw.country.trim() : "CZ",
        note: typeof raw.note === "string" ? raw.note : "",
        latitude: typeof raw.latitude === "number" && Number.isFinite(raw.latitude) ? raw.latitude : null,
        longitude: typeof raw.longitude === "number" && Number.isFinite(raw.longitude) ? raw.longitude : null,
        placeId: typeof raw.placeId === "string" && raw.placeId.trim() ? raw.placeId.trim() : null,
    }
}

export function defaultCountryForCity(cityId: string): string {
    return cityId.startsWith("cz_") ? "CZ" : "UA"
}

export function emptyDeliveryAddressForCity(cityId: string): DeliveryAddressPayload {
    return { ...emptyDeliveryAddress(), country: defaultCountryForCity(cityId) }
}

export function entryToPayload(e: DeliveryAddressEntryApi): DeliveryAddressPayload {
    return normalizeDeliveryPayload(e)
}

export function formatDeliveryOneLine(a: DeliveryAddressPayload): string {
    const parts = [a.line1.trim(), a.postalCode.trim(), a.city.trim()].filter(Boolean)
    return parts.join(", ") || "—"
}

/** Multi-line address for order detail cards (street, optional line2, city line, country). */
export function formatDeliveryLines(a: DeliveryAddressPayload): string[] {
    const lines: string[] = []
    if (a.line1.trim()) lines.push(a.line1.trim())
    if (a.line2?.trim()) lines.push(a.line2.trim())
    const cityLine = [a.postalCode.trim(), a.city.trim()].filter(Boolean).join(" ")
    if (cityLine) lines.push(cityLine)
    if (a.country?.trim()) lines.push(a.country.trim())
    return lines
}

export function hasGeoCoordinates(a: DeliveryAddressPayload): boolean {
    return (
        a.latitude != null &&
        a.longitude != null &&
        Number.isFinite(a.latitude) &&
        Number.isFinite(a.longitude)
    )
}

/** Saved street/city present (incl. legacy addresses without coordinates). */
export function hasSavedStructuredAddress(a: DeliveryAddressPayload): boolean {
    return Boolean(a.line1.trim() && a.city.trim())
}

/** Label for the address search field when editing an existing address. */
export function formatAddressSearchLabel(a: DeliveryAddressPayload): string {
    const oneLine = formatDeliveryOneLine(a)
    return oneLine === "—" ? "" : oneLine
}

/** Stable fingerprint for deduping / selection (matches server dedupe). */
export function deliveryAddressFingerprint(a: DeliveryAddressPayload): string {
    const c = (a.country && a.country.trim()) || "CZ"
    return [a.line1, a.line2, a.city, a.postalCode, c].map(s => s.trim().toLowerCase()).join("|")
}

export type AddressChoiceRow = {
    choiceId: string
    payload: DeliveryAddressPayload
    primary?: boolean
}

export function getPrimaryAddressFromBook(book: DeliveryAddressBookApi | null): DeliveryAddressPayload | null {
    if (!book) return null
    const primaryEntry = book.recentAddresses.find(e => e.primary)
    if (primaryEntry) return entryToPayload(primaryEntry)
    if (book.profileAddress) return normalizeDeliveryPayload(book.profileAddress)
    return null
}

export function resolveDefaultCartAddress(book: DeliveryAddressBookApi | null): DeliveryAddressPayload {
    return getPrimaryAddressFromBook(book) ?? emptyDeliveryAddress()
}

/** All saved addresses for the cart, primary first. Includes legacy profile-only entries. */
export function buildMergedAddressChoices(book: DeliveryAddressBookApi | null): AddressChoiceRow[] {
    if (!book) return []

    const rows: AddressChoiceRow[] = [...book.recentAddresses]
        .sort((a, b) => {
            const aPrimary = a.primary ? 1 : 0
            const bPrimary = b.primary ? 1 : 0
            if (aPrimary !== bPrimary) return bPrimary - aPrimary
            const aTime = a.lastUsedAt ? Date.parse(a.lastUsedAt) : 0
            const bTime = b.lastUsedAt ? Date.parse(b.lastUsedAt) : 0
            return bTime - aTime
        })
        .map(e => ({
            choiceId: e.id,
            payload: entryToPayload(e),
            primary: Boolean(e.primary),
        }))

    const profile = book.profileAddress ? normalizeDeliveryPayload(book.profileAddress) : null
    if (profile && hasSavedStructuredAddress(profile)) {
        const profileFp = deliveryAddressFingerprint(profile)
        if (!rows.some(row => deliveryAddressFingerprint(row.payload) === profileFp)) {
            rows.unshift({
                choiceId: "__profile__",
                payload: profile,
                primary: !rows.some(row => row.primary),
            })
        }
    }

    return rows
}

export async function fetchDeliveryAddressBook(): Promise<DeliveryAddressBookApi> {
    return fetchJSON<DeliveryAddressBookApi>(`${API_BASE}/api/v1/users/me/delivery-address-book`)
}

/** Saves the primary address from the account page. */
export async function savePrimaryDeliveryAddress(body: DeliveryAddressPayload): Promise<DeliveryAddressBookApi> {
    return fetchJSON<DeliveryAddressBookApi>(`${API_BASE}/api/v1/users/me/delivery-address-book`, {
        method: "PUT",
        body: JSON.stringify(body),
    })
}

/** @deprecated Use savePrimaryDeliveryAddress */
export async function saveProfileDeliveryAddress(body: DeliveryAddressPayload): Promise<DeliveryAddressBookApi> {
    return savePrimaryDeliveryAddress(body)
}

export async function createDeliveryAddress(
    body: DeliveryAddressPayload,
    primary: boolean
): Promise<DeliveryAddressBookApi> {
    return fetchJSON<DeliveryAddressBookApi>(`${API_BASE}/api/v1/users/me/delivery-address-book/addresses`, {
        method: "POST",
        body: JSON.stringify({ address: body, primary }),
    })
}

export async function updateDeliveryAddress(
    addressId: string,
    body: DeliveryAddressPayload,
    primary: boolean
): Promise<DeliveryAddressBookApi> {
    return fetchJSON<DeliveryAddressBookApi>(
        `${API_BASE}/api/v1/users/me/delivery-address-book/addresses/${encodeURIComponent(addressId)}`,
        {
            method: "PUT",
            body: JSON.stringify({ address: body, primary }),
        }
    )
}

export async function deleteDeliveryAddress(addressId: string): Promise<DeliveryAddressBookApi> {
    return fetchJSON<DeliveryAddressBookApi>(
        `${API_BASE}/api/v1/users/me/delivery-address-book/addresses/${encodeURIComponent(addressId)}`,
        { method: "DELETE" }
    )
}

export function isDeliveryAddressComplete(a: DeliveryAddressPayload): boolean {
    return Boolean(
        a.line1.trim() && a.city.trim() && a.postalCode.trim() && hasGeoCoordinates(a)
    )
}

/** Edit/save without re-picking from Places (legacy book entries). */
export function isDeliveryAddressSavable(a: DeliveryAddressPayload): boolean {
    return Boolean(a.line1.trim() && a.city.trim() && a.postalCode.trim())
}
