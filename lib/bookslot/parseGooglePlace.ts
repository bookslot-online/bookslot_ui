export type GoogleAddressComponent = {
  long_name?: string;
  short_name?: string;
  types?: string[];
};

export type GooglePlaceLike = {
  place_id?: string;
  formatted_address?: string;
  address_components?: GoogleAddressComponent[];
};

export type ParsedSalonPlace = {
  addressLine: string;
  city: string;
  mapsPlaceId: string;
  formatted: string;
};

function component(components: GoogleAddressComponent[] | undefined, type: string): string {
  const hit = components?.find((c) => c.types?.includes(type));
  return hit?.long_name?.trim() ?? "";
}

export function parseGooglePlace(place: GooglePlaceLike): ParsedSalonPlace | null {
  const mapsPlaceId = place.place_id?.trim() ?? "";
  if (!mapsPlaceId) return null;

  const comps = place.address_components ?? [];
  const streetNumber = component(comps, "street_number");
  const route = component(comps, "route");
  const addressLine =
    [route, streetNumber].filter(Boolean).join(" ").trim() ||
    place.formatted_address?.split(",")[0]?.trim() ||
    "";
  const city =
    component(comps, "locality") ||
    component(comps, "postal_town") ||
    component(comps, "administrative_area_level_2");

  if (!addressLine && !city) return null;
  const formatted =
    place.formatted_address?.trim() || [addressLine, city].filter(Boolean).join(", ");
  return { addressLine, city, mapsPlaceId, formatted };
}
