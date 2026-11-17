"use client"

import type { DeliveryAddressPayload } from "@/lib/sushiboss/deliveryAddressApi"
import { loadGoogleMapsPlaces } from "@/lib/sushiboss/googleMapsLoader"

function buildGeocodeQuery(address: DeliveryAddressPayload): string {
    return [address.line1, address.postalCode, address.city, address.country]
        .map(v => v.trim())
        .filter(Boolean)
        .join(", ")
}

export async function geocodeDeliveryAddress(
    address: DeliveryAddressPayload,
    countryBias: string,
    mapsLanguage: string
): Promise<{ latitude: number; longitude: number } | null> {
    const query = buildGeocodeQuery(address)
    if (!query) return null
    await loadGoogleMapsPlaces(mapsLanguage)

    return new Promise(resolve => {
        const geocoder = new google.maps.Geocoder()
        geocoder.geocode(
            {
                address: query,
                componentRestrictions: { country: countryBias.toLowerCase() },
            },
            (results, status) => {
                if (status !== "OK" || !results?.length) {
                    resolve(null)
                    return
                }
                const loc = results[0].geometry.location
                resolve({ latitude: loc.lat(), longitude: loc.lng() })
            }
        )
    })
}
