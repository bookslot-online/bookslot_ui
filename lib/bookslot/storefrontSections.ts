/** Canonical public salon section order (anchors / landmarks). */
export const SALON_SECTION_ORDER = [
  "hero",
  "services",
  "about",
  "gallery",
  "contact",
  "footer",
] as const;

export type SalonSectionId = (typeof SALON_SECTION_ORDER)[number];