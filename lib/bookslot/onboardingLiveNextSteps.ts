export const LIVE_NEXT_STEP_HREFS = {
  hero: "/admin/settings/site#site-hero",
  servicePhotos: "/admin/services#service-photos",
  hours: "/admin/opening-hours#opening-hours",
} as const;

export type LiveNextStepId = keyof typeof LIVE_NEXT_STEP_HREFS;
