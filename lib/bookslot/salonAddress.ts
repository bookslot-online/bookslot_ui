export type SalonAddress = {
  street: string;
  city: string;
  full: string;
};

export function formatSalonAddress(
  addressLine?: string | null,
  city?: string | null,
): SalonAddress | null {
  const street = addressLine?.trim() ?? "";
  const place = city?.trim() ?? "";
  if (!street && !place) return null;
  const full = [street, place].filter(Boolean).join(", ");
  return { street, city: place, full };
}

export function mapsSearchUrl(query: string, placeId?: string | null): string {
  const params = new URLSearchParams({ api: "1", query });
  const id = placeId?.trim();
  if (id) params.set("query_place_id", id);
  return `https://www.google.com/maps/search/?${params.toString()}`;
}

/** Display-only grouping for E.164-style numbers; `tel:` should keep the raw value. */
export function formatPhoneDisplay(phone: string): string {
  const compact = phone.replace(/[^\d+]/g, "");
  const cz = compact.match(/^(\+420)(\d{3})(\d{3})(\d{3})$/);
  if (cz) return `${cz[1]} ${cz[2]} ${cz[3]} ${cz[4]}`;
  const intl = compact.match(/^(\+\d{1,3})(\d{3})(\d{3})(\d{2,4})$/);
  if (intl) return `${intl[1]} ${intl[2]} ${intl[3]} ${intl[4]}`;
  return phone.trim();
}
