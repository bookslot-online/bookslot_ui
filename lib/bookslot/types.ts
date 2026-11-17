export type WeeklyHourBlock = {
  dayOfWeek: number;
  opensAt?: string;
  closesAt?: string;
  closed?: boolean;
};

export type WorkspacePublicDto = {
  id: string;
  hostLabel: string;
  titlesByLocale: Record<string, string>;
  taglineByLocale?: Record<string, string>;
  aboutByLocale: Record<string, string>;
  city?: string;
  phoneE164?: string;
  instagramHandle?: string;
  logoAssetPath?: string;
  heroAssetPath?: string;
  accentColorHex?: string;
  ianaTimeZone?: string;
  weeklyHours?: WeeklyHourBlock[];
};

export type TreatmentPublicDto = {
  id: string;
  workspaceId: string;
  titlesByLocale: Record<string, string>;
  descriptionsByLocale: Record<string, string>;
  priceMinorUnits: number;
  durationMinutes: number;
  coverAssetPath?: string;
  sortIndex: number;
};

export type PortfolioAssetPublicDto = {
  id: string;
  workspaceId: string;
  assetPath: string;
  captionsByLocale: Record<string, string>;
  sortIndex: number;
};

export type StorefrontPublicDto = {
  workspace: WorkspacePublicDto;
  treatments: TreatmentPublicDto[];
  portfolio: PortfolioAssetPublicDto[];
  bookingLeadDays?: number;
};

export type ReservationTreatmentSnapshotDto = {
  treatmentId?: string;
  titlesByLocale?: Record<string, string>;
  priceMinorUnits?: number;
  durationMinutes?: number;
};

export type ReservationPublicDto = {
  id: string;
  workspaceId: string;
  startsAt: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "NO_SHOW";
  guestGivenName?: string;
  guestFamilyName?: string;
  treatmentSnapshot?: ReservationTreatmentSnapshotDto;
};