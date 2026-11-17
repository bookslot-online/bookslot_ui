import { fetchJSON } from "@/lib/api"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

export type VenueShiftRole = "COURIER" | "VENUE" | "KITCHEN"

export type VenueShiftMember = {
    login: string
    firstName: string
    lastName: string
    role: string
    addedAt?: string | null
    removedAt?: string | null
    replacedByLogin?: string | null
}

export type VenueShiftEvent = {
    type: "START" | "ADD" | "REMOVE" | "REPLACE" | "END"
    login?: string | null
    role?: string | null
    at?: string | null
    byLogin?: string | null
    replacedByLogin?: string | null
}

export type VenueShift = {
    id: string
    cityId: string
    startedByLogin: string
    startedAt?: string | null
    endedAt?: string | null
    endedByLogin?: string | null
    members: VenueShiftMember[]
    events: VenueShiftEvent[]
}

export type VenueShiftStaff = {
    login: string
    firstName: string
    lastName: string
    roles: string[]
}

export type StartVenueShiftPayload = {
    members: { login: string; role: string }[]
}

/** Active shift for the caller's venue, or null when none (HTTP 204). */
export async function fetchActiveVenueShift(): Promise<VenueShift | null> {
    const data = await fetchJSON<VenueShift | undefined>(`${API_BASE}/api/v1/shop/venue/shift`)
    return data ?? null
}

/** Available shop staff (couriers / cashiers / cooks) for the caller's venue. */
export async function fetchVenueShiftStaff(): Promise<VenueShiftStaff[]> {
    const data = await fetchJSON<VenueShiftStaff[]>(`${API_BASE}/api/v1/shop/venue/shift/staff`)
    return Array.isArray(data) ? data : []
}

export async function startVenueShift(payload: StartVenueShiftPayload): Promise<VenueShift> {
    return fetchJSON<VenueShift>(`${API_BASE}/api/v1/shop/venue/shift/start`, {
        method: "POST",
        body: JSON.stringify(payload),
    })
}

export async function endVenueShift(): Promise<VenueShift> {
    return fetchJSON<VenueShift>(`${API_BASE}/api/v1/shop/venue/shift/end`, {
        method: "POST",
    })
}

export async function addVenueShiftMember(login: string, role: string): Promise<VenueShift> {
    return fetchJSON<VenueShift>(`${API_BASE}/api/v1/shop/venue/shift/members`, {
        method: "POST",
        body: JSON.stringify({ login, role }),
    })
}

export async function removeVenueShiftMember(login: string): Promise<VenueShift> {
    return fetchJSON<VenueShift>(
        `${API_BASE}/api/v1/shop/venue/shift/members/${encodeURIComponent(login)}`,
        { method: "DELETE" }
    )
}

export async function replaceVenueShiftMember(
    login: string,
    newLogin: string,
    role: string
): Promise<VenueShift> {
    return fetchJSON<VenueShift>(
        `${API_BASE}/api/v1/shop/venue/shift/members/${encodeURIComponent(login)}/replace`,
        {
            method: "POST",
            body: JSON.stringify({ newLogin, role }),
        }
    )
}
