import type { MatchedSubstring } from "./splitMatchedText";

export type AddressPrediction = {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText: string;
  matches: MatchedSubstring[];
};

function asPredictions(
  raw: google.maps.places.AutocompletePrediction[] | null | undefined,
): AddressPrediction[] {
  return (raw ?? [])
    .filter((item) => Boolean(item.place_id))
    .map((item) => ({
      placeId: item.place_id,
      description: item.description,
      mainText: item.structured_formatting?.main_text || item.description,
      secondaryText: item.structured_formatting?.secondary_text ?? "",
      matches: item.structured_formatting?.main_text_matched_substrings ?? [],
    }));
}

export function fetchAddressPredictions(
  input: string,
  language: string,
  sessionToken?: google.maps.places.AutocompleteSessionToken,
): Promise<AddressPrediction[]> {
  return new Promise((resolve, reject) => {
    const service = new google.maps.places.AutocompleteService();
    service.getPlacePredictions(
      {
        input,
        language,
        sessionToken,
      },
      (predictions, status) => {
        if (status === "ZERO_RESULTS") {
          resolve([]);
          return;
        }
        if (status === "OK") {
          resolve(asPredictions(predictions));
          return;
        }
        reject(new Error(status || "PREDICTION_FAILED"));
      },
    );
  });
}

export function fetchPlaceDetails(
  placeId: string,
  sessionToken?: google.maps.places.AutocompleteSessionToken,
): Promise<google.maps.places.PlaceResult> {
  return new Promise((resolve, reject) => {
    const attribution = document.createElement("div");
    attribution.setAttribute("aria-hidden", "true");
    attribution.style.display = "none";
    document.body.appendChild(attribution);
    const service = new google.maps.places.PlacesService(attribution);
    service.getDetails(
      {
        placeId,
        fields: ["address_components", "place_id", "formatted_address"],
        sessionToken,
      },
      (place, status) => {
        attribution.remove();
        if (status !== "OK" || !place) {
          reject(new Error(status || "DETAILS_FAILED"));
          return;
        }
        resolve(place);
      },
    );
  });
}
