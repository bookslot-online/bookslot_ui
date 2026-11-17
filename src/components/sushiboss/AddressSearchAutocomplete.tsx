"use client"

import { useEffect, useRef, useState } from "react"
import { DELIVERY_INPUT_CLS } from "@/components/sushiboss/DeliveryAddressFormFields"
import {
    formatAddressSearchLabel,
    hasGeoCoordinates,
    type DeliveryAddressPayload,
} from "@/lib/sushiboss/deliveryAddressApi"
import { loadGoogleMapsPlaces, getGoogleMapsApiKey } from "@/lib/sushiboss/googleMapsLoader"
import { parseGooglePlaceToAddress } from "@/lib/sushiboss/parseGooglePlace"

export function AddressSearchAutocomplete({
    value,
    onPlaceSelected,
    label,
    placeholder,
    hint,
    loadErrorLabel,
    countryBias,
    mapsLanguage,
}: {
    value: DeliveryAddressPayload
    onPlaceSelected: (next: DeliveryAddressPayload) => void
    label: string
    placeholder: string
    hint?: string
    loadErrorLabel: string
    /** ISO 3166-1 alpha-2, e.g. CZ or UA */
    countryBias: string
    mapsLanguage: string
}) {
    const inputRef = useRef<HTMLInputElement>(null)
    const valueRef = useRef(value)
    const onPlaceSelectedRef = useRef(onPlaceSelected)
    const [query, setQuery] = useState(() => formatAddressSearchLabel(value))
    const [loadError, setLoadError] = useState<string | null>(null)

    valueRef.current = value
    onPlaceSelectedRef.current = onPlaceSelected

    useEffect(() => {
        setQuery(formatAddressSearchLabel(value))
    }, [value.latitude, value.longitude, value.line1, value.city, value.postalCode, value.country])

    useEffect(() => {
        if (!getGoogleMapsApiKey()) {
            setLoadError(loadErrorLabel)
            return
        }
        let autocomplete: google.maps.places.Autocomplete | null = null
        let cancelled = false

        void loadGoogleMapsPlaces(mapsLanguage)
            .then(() => {
                if (cancelled || !inputRef.current) return
                setLoadError(null)
                autocomplete = new google.maps.places.Autocomplete(inputRef.current, {
                    componentRestrictions: { country: countryBias.toLowerCase() },
                    fields: ["address_components", "geometry", "place_id", "formatted_address"],
                    types: ["address"],
                })
                autocomplete.addListener("place_changed", () => {
                    const place = autocomplete?.getPlace()
                    if (!place) return
                    const parsed = parseGooglePlaceToAddress(place, valueRef.current)
                    if (parsed) {
                        onPlaceSelectedRef.current(parsed)
                        setQuery(place.formatted_address ?? formatAddressSearchLabel(parsed))
                    }
                })
            })
            .catch(() => setLoadError(loadErrorLabel))

        return () => {
            cancelled = true
            if (autocomplete) {
                google.maps.event.clearInstanceListeners(autocomplete)
            }
        }
    }, [countryBias, loadErrorLabel, mapsLanguage])

    return (
        <div className="address-search-field">
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">{label}</label>
            <input
                ref={inputRef}
                className={DELIVERY_INPUT_CLS + " ring-1 ring-sushiboss-brown/25 dark:ring-red-300/20"}
                value={query}
                onChange={e => {
                    const next = e.target.value
                    setQuery(next)
                    if (!next.trim() && hasGeoCoordinates(valueRef.current)) {
                        onPlaceSelected({
                            ...valueRef.current,
                            line1: "",
                            city: "",
                            postalCode: "",
                            country: valueRef.current.country,
                            latitude: null,
                            longitude: null,
                            placeId: null,
                        })
                    }
                }}
                placeholder={placeholder}
                autoComplete="off"
            />
            {hint ? <p className="mt-1 text-xs text-zinc-500 dark:text-sushiboss-ash/90">{hint}</p> : null}
            {loadError ? <p className="mt-1 text-xs text-amber-700 dark:text-amber-300/95">{loadError}</p> : null}
        </div>
    )
}
