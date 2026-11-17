/* Minimal types for Places Autocomplete used in delivery address search. */
declare namespace google.maps.places {
    class Autocomplete {
        constructor(input: HTMLInputElement, opts?: AutocompleteOptions)
        addListener(event: string, handler: () => void): void
        getPlace(): PlaceResult
    }
    interface AutocompleteOptions {
        componentRestrictions?: { country: string | string[] }
        fields?: string[]
        types?: string[]
    }
    interface PlaceResult {
        place_id?: string
        formatted_address?: string
        geometry?: { location?: { lat(): number; lng(): number } }
        address_components?: Array<{
            long_name: string
            short_name: string
            types: string[]
        }>
    }
}

declare namespace google.maps {
    interface MapsEventListener {
        remove(): void
    }
    class Geocoder {
        geocode(
            request: GeocoderRequest,
            callback: (results: GeocoderResult[] | null, status: GeocoderStatus) => void
        ): void
    }
    interface GeocoderRequest {
        address?: string
        componentRestrictions?: { country: string | string[] }
    }
    interface GeocoderResult {
        geometry: { location: { lat(): number; lng(): number } }
    }
    type GeocoderStatus = "OK" | "ZERO_RESULTS" | "ERROR" | "INVALID_REQUEST" | "OVER_QUERY_LIMIT" | "REQUEST_DENIED" | "UNKNOWN_ERROR"
    namespace event {
        function clearInstanceListeners(instance: object): void
    }
}

declare const google: {
    maps: {
        places: typeof google.maps.places
        event: typeof google.maps.event
        Geocoder: typeof google.maps.Geocoder
    }
}
