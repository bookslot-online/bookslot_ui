import type { DeliveryAddressPayload } from "@/lib/sushiboss/deliveryAddressApi"
import { defaultCountryForCity } from "@/lib/sushiboss/deliveryAddressApi"
import type { ShopBranch } from "@/lib/sushiboss/shopBranchTypes"

export type ShopFulfillmentChannel = "DELIVERY" | "PICKUP"
export type ShopFulfillmentTiming = "asap" | "scheduled"

export const FULFILLMENT_SLOT_MINUTES = 15
export const FULFILLMENT_MIN_LEAD_MINUTES = 120
export const FULFILLMENT_MAX_DAYS_AHEAD = 7

export function timeZoneForShopCity(cityId: string): string {
    return cityId.startsWith("cz_") ? "Europe/Prague" : "Europe/Kyiv"
}

export function fulfillmentHours(cityId: string, channel: ShopFulfillmentChannel) {
    if (cityId.startsWith("cz_")) {
        return {
            timeZone: "Europe/Prague",
            openMinutes: 11 * 60,
            lastSlotMinutes: channel === "PICKUP" ? 22 * 60 + 30 : 22 * 60,
        }
    }
    return {
        timeZone: "Europe/Kyiv",
        openMinutes: 10 * 60,
        lastSlotMinutes: 22 * 60,
    }
}

type ZonedParts = {
    year: number
    month: number
    day: number
    hour: number
    minute: number
}

function zonedParts(date: Date, timeZone: string): ZonedParts {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
    }).formatToParts(date)
    const get = (type: Intl.DateTimeFormatPartTypes) =>
        Number(parts.find(p => p.type === type)?.value ?? "0")
    return {
        year: get("year"),
        month: get("month"),
        day: get("day"),
        hour: get("hour"),
        minute: get("minute"),
    }
}

export function ymdHmInZone(date: Date, timeZone: string): { ymd: string; hm: string } {
    const p = zonedParts(date, timeZone)
    return {
        ymd: `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`,
        hm: `${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`,
    }
}

export function ymdInZone(date: Date, timeZone: string): string {
    return ymdHmInZone(date, timeZone).ymd
}

function addCalendarDays(ymd: string, days: number): string {
    const [y, m, d] = ymd.split("-").map(Number)
    const utc = Date.UTC(y, (m ?? 1) - 1, (d ?? 1) + days)
    const dt = new Date(utc)
    return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`
}

export function instantFromZonedLocal(ymd: string, hm: string, timeZone: string): string {
    const [y, m, d] = ymd.split("-").map(Number)
    const [hour, minute] = hm.split(":").map(Number)
    let utc = Date.UTC(y, (m ?? 1) - 1, d ?? 1, hour ?? 0, minute ?? 0, 0)
    for (let i = 0; i < 4; i++) {
        const p = zonedParts(new Date(utc), timeZone)
        const wanted = Date.UTC(y, (m ?? 1) - 1, d ?? 1, hour ?? 0, minute ?? 0)
        const got = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute)
        utc += wanted - got
    }
    return new Date(utc).toISOString()
}

export function listFulfillmentDateYmds(cityId: string, now = new Date()): string[] {
    const tz = timeZoneForShopCity(cityId)
    const today = ymdInZone(now, tz)
    const dates: string[] = []
    for (let i = 0; i <= FULFILLMENT_MAX_DAYS_AHEAD; i++) {
        dates.push(addCalendarDays(today, i))
    }
    return dates
}

function hmFromMinutes(total: number): string {
    const h = Math.floor(total / 60)
    const m = total % 60
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`
}

export function listFulfillmentTimeSlots(
    cityId: string,
    channel: ShopFulfillmentChannel,
    ymd: string,
    now = new Date()
): string[] {
    const hours = fulfillmentHours(cityId, channel)
    const today = ymdInZone(now, hours.timeZone)
    const minLeadMs = FULFILLMENT_MIN_LEAD_MINUTES * 60 * 1000
    const slots: string[] = []
    for (let minutes = hours.openMinutes; minutes <= hours.lastSlotMinutes; minutes += FULFILLMENT_SLOT_MINUTES) {
        const hm = hmFromMinutes(minutes)
        const iso = instantFromZonedLocal(ymd, hm, hours.timeZone)
        const at = new Date(iso)
        if (ymd === today && at.getTime() < now.getTime() + minLeadMs) continue
        slots.push(hm)
    }
    return slots
}

export type PersistedCartFulfillment = {
    channel: ShopFulfillmentChannel
    timing: ShopFulfillmentTiming
    ymd: string | null
    hm: string | null
}

/** Re-apply a saved cart schedule, dropping slots that are no longer bookable. */
export function resolvePersistedFulfillment(
    stored: PersistedCartFulfillment | null,
    cityId: string,
    now = new Date()
): PersistedCartFulfillment {
    const channel: ShopFulfillmentChannel = stored?.channel === "PICKUP" ? "PICKUP" : "DELIVERY"
    if (stored?.timing !== "scheduled") {
        return { channel, timing: "asap", ymd: null, hm: null }
    }
    const dates = listFulfillmentDateYmds(cityId, now)
    const start = stored.ymd && dates.includes(stored.ymd) ? dates.indexOf(stored.ymd) : 0
    for (let i = start; i < dates.length; i++) {
        const ymd = dates[i]!
        const slots = listFulfillmentTimeSlots(cityId, channel, ymd, now)
        if (slots.length === 0) continue
        const hm = i === start && stored.hm && slots.includes(stored.hm) ? stored.hm : slots[0]!
        return { channel, timing: "scheduled", ymd, hm }
    }
    return { channel, timing: "asap", ymd: null, hm: null }
}

export function pickupAddressFromBranch(branch: ShopBranch): DeliveryAddressPayload {
    return {
        line1: branch.addressLine,
        line2: "",
        city: "",
        postalCode: "",
        country: defaultCountryForCity(branch.cityId),
        note: "",
        latitude: branch.lat ?? null,
        longitude: branch.lon ?? null,
    }
}

export function formatFulfillmentInstant(
    iso: string | null | undefined,
    locale: string,
    cityId: string
): string | null {
    if (!iso) return null
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return null
    return new Intl.DateTimeFormat(locale, {
        timeZone: timeZoneForShopCity(cityId),
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
    }).format(d)
}

export function dateChipLabel(ymd: string, todayYmd: string, tomorrowYmd: string, todayLabel: string, tomorrowLabel: string, locale: string): string {
    if (ymd === todayYmd) return todayLabel
    if (ymd === tomorrowYmd) return tomorrowLabel
    const [y, m, d] = ymd.split("-").map(Number)
    const dt = new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1))
    return new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(dt)
}
