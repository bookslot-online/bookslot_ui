export type StudioProfileDraft = {
  title: string;
  about: string;
  tagline: string;
  heroKicker: string;
  heroHint: string;
  heroKickerEnabled: boolean;
  heroHintEnabled: boolean;
  heroTaglineEnabled: boolean;
  heroTextMode: string;
  heroTextSize: string;
  phone: string;
  addressLine: string;
  city: string;
  mapsPlaceId: string;
  instagram: string;
  threads: string;
  facebook: string;
  tiktok: string;
  youtube: string;
  pinterest: string;
  telegram: string;
  xHandle: string;
  whatsapp: string;
  currency: string;
  brandColors: unknown;
};

export function studioProfileDraftSnapshot(draft: StudioProfileDraft): string {
  return JSON.stringify(draft);
}
