import type { DeliveryAddressPayload } from "@/lib/sushiboss/deliveryAddressApi"

function component(
    components: google.maps.places.PlaceResult["address_components"],
    type: string,
    name: "long_name" | "short_name" = "long_name"
): string {
    const hit = components?.find(c => c.types.includes(type))
    return hit?.[name]?.trim() ?? ""
}

export function parseGooglePlaceToAddress(
    place: google.maps.places.PlaceResult,
    previous: DeliveryAddressPayload
): DeliveryAddressPayload | null {
    const lat = place.geometry?.location?.lat()
    const lng = place.geometry?.location?.lng()
    if (lat == null || lng == null || !Number.isFinite(lat) || !Number.isFinite(lng)) {
        return null
    }

    const comps = place.address_components ?? []
    const streetNumber = component(comps, "street_number")
    const route = component(comps, "route")
    const line1 = [route, streetNumber].filter(Boolean).join(" ").trim() || place.formatted_address?.split(",")[0]?.trim() || ""
    const city =
        component(comps, "locality") ||
        component(comps, "postal_town") ||
        component(comps, "administrative_area_level_2")
    const postalCode = component(comps, "postal_code")
    const country = component(comps, "country", "short_name") || previous.country

    return {
        line1,
        line2: previous.line2,
        city,
        postalCode,
        country,
        note: previous.note,
        latitude: lat,
        longitude: lng,
        placeId: place.place_id ?? null,
    }
}
