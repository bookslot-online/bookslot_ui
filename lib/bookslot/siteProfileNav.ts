export const SITE_PROFILE_SECTION_IDS = [
  "site-profile",
  "site-hero",
  "site-contact",
  "site-socials",
  "site-look",
  "site-booking",
] as const;

export type SiteProfileSectionId = (typeof SITE_PROFILE_SECTION_IDS)[number];

export function isSiteProfileSectionId(value: string): value is SiteProfileSectionId {
  return (SITE_PROFILE_SECTION_IDS as readonly string[]).includes(value);
}

export function pickSiteProfileSection(
  ids: readonly string[],
  tops: readonly number[],
  markerPx: number,
  atBottom: boolean,
): string {
  if (!ids.length) return "";
  if (atBottom) return ids[ids.length - 1];
  let current = ids[0];
  for (let i = 0; i < ids.length; i++) {
    if (tops[i] <= markerPx) current = ids[i];
  }
  return current;
}

export function chipScrollLeftToCenter(
  chipOffsetLeft: number,
  chipWidth: number,
  viewportWidth: number,
  maxScroll: number,
): number {
  const centered = chipOffsetLeft - (viewportWidth - chipWidth) / 2;
  const cap = Math.max(0, maxScroll);
  return Math.min(Math.max(0, centered), cap);
}
