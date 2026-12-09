import { hasMapsConsent } from "@/lib/legal/cookieConsent";

export {};

declare global {
  namespace google.maps.places {
    interface AutocompletePrediction {
      description: string;
      place_id: string;
      structured_formatting?: {
        main_text: string;
        secondary_text?: string;
        main_text_matched_substrings?: Array<{ offset: number; length: number }>;
      };
    }

    interface AutocompleteServiceRequest {
      input: string;
      language?: string;
      types?: string[];
      sessionToken?: AutocompleteSessionToken;
    }

    interface PlaceResult {
      place_id?: string;
      formatted_address?: string;
      address_components?: Array<{ long_name: string; short_name: string; types: string[] }>;
    }

    class AutocompleteSessionToken {}

    class AutocompleteService {
      getPlacePredictions(
        request: AutocompleteServiceRequest,
        callback: (predictions: AutocompletePrediction[] | null, status: string) => void,
      ): void;
    }

    class PlacesService {
      constructor(attributionNode: HTMLDivElement);
      getDetails(
        request: { placeId: string; fields: string[]; sessionToken?: AutocompleteSessionToken },
        callback: (place: PlaceResult | null, status: string) => void,
      ): void;
    }
  }

  namespace google.maps {
    const event: {
      clearInstanceListeners(instance: unknown): void;
    };
  }

  interface Window {
    google?: {
      maps: typeof google.maps & { places: typeof google.maps.places };
    };
  }
}

let loadPromise: Promise<void> | null = null;

export function getGoogleMapsApiKey(): string | null {
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();
  return key && key.length > 0 ? key : null;
}

export function loadGoogleMapsPlaces(language: string): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Maps can only load in the browser"));
  }
  if (window.google?.maps?.places) {
    return Promise.resolve();
  }
  if (!hasMapsConsent()) {
    return Promise.reject(new Error("maps_consent_required"));
  }
  if (loadPromise) return loadPromise;

  const apiKey = getGoogleMapsApiKey();
  if (!apiKey) {
    return Promise.reject(new Error("NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is not configured"));
  }

  loadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-bookslot="gmaps"]');
    if (existing) {
      if (window.google?.maps?.places) {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Google Maps failed to load")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.dataset.bookslot = "gmaps";
    script.async = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places&language=${encodeURIComponent(language)}`;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Google Maps failed to load"));
    document.head.appendChild(script);
  });

  return loadPromise;
}
