let loadPromise: Promise<void> | null = null

export function getGoogleMapsApiKey(): string | null {
    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim()
    return key && key.length > 0 ? key : null
}

export function loadGoogleMapsPlaces(language: string): Promise<void> {
    if (typeof window === "undefined") {
        return Promise.reject(new Error("Google Maps can only load in the browser"))
    }
    if (window.google?.maps?.places) {
        return Promise.resolve()
    }
    if (loadPromise) return loadPromise

    const apiKey = getGoogleMapsApiKey()
    if (!apiKey) {
        return Promise.reject(new Error("NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is not configured"))
    }

    loadPromise = new Promise((resolve, reject) => {
        const existing = document.querySelector<HTMLScriptElement>('script[data-sushiboss="gmaps"]')
        if (existing) {
            existing.addEventListener("load", () => resolve(), { once: true })
            existing.addEventListener("error", () => reject(new Error("Google Maps failed to load")), { once: true })
            return
        }
        const script = document.createElement("script")
        script.dataset.sushiboss = "gmaps"
        script.async = true
        script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places&language=${encodeURIComponent(language)}`
        script.onload = () => resolve()
        script.onerror = () => reject(new Error("Google Maps failed to load"))
        document.head.appendChild(script)
    })

    return loadPromise
}
