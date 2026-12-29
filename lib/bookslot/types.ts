import type { HeroSlideLayout } from "./heroSlideLayout";
import type { TreatmentPricing, TreatmentPricingMode } from "./treatmentPricing";

export type { TreatmentPricing, TreatmentPricingMode } from "./treatmentPricing";

export type { HeroSlideLayout as ServiceResultPhotoLayout } from "./heroSlideLayout";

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
  heroKickerByLocale?: Record<string, string>;
  heroHintByLocale?: Record<string, string>;
  heroKickerEnabled?: boolean;
  heroHintEnabled?: boolean;
  heroTaglineEnabled?: boolean;
  aboutByLocale: Record<string, string>;
  city?: string;
  cityByLocale?: Record<string, string>;
  addressLine?: string;
  mapsPlaceId?: string;
  phoneE164?: string;
  instagramHandle?: string;
  threadsHandle?: string;
  facebookHandle?: string;
  tiktokHandle?: string;
  youtubeHandle?: string;
  pinterestHandle?: string;
  telegramHandle?: string;
  xHandle?: string;
  whatsappHandle?: string;
  logoAssetPath?: string;
  heroAssetPath?: string;
  heroAssetPaths?: string[];
  heroSlideLayouts?: HeroSlideLayout[];
  accentColorHex?: string;
  accentColorHexLight?: string;
  accentColorHexDark?: string;
  accentForegroundHexLight?: string;
  accentForegroundHexDark?: string;
  heroTextMode?: string;
  heroTextSize?: string;
  heroTextColor?: string;
  heroCopyX?: number;
  heroCopyY?: number;
  ianaTimeZone?: string;
  weeklyHours?: WeeklyHourBlock[];
  defaultCurrency?: string;
  bookingsEnabled?: boolean;
  claimStatus?: string | null;
  claimToken?: string | null;
  claimExpiresAt?: string | null;
  serviceCatalogEnabled?: boolean;
  serviceCatalogMinCount?: number;
  serviceCatalogDetailSize?: string;
};

export type BookingQuestionDto = {
  id: string;
  promptByLocale: Record<string, string>;
  required: boolean;
};

export type BookingAnswerDto = {
  questionId: string;
  promptByLocale?: Record<string, string>;
  answer: string;
};

export type TreatmentPublicDto = {
  id: string;
  workspaceId: string;
  titlesByLocale: Record<string, string>;
  descriptionsByLocale: Record<string, string>;
  priceMinorUnits: number;
  currency?: string;
  durationMinutes: number;
  bufferMinutes?: number;
  bookingQuestions?: BookingQuestionDto[];
  pricing?: TreatmentPricing;
  coverAssetPath?: string;
  resultAssetPaths?: string[];
  resultAssetLayouts?: HeroSlideLayout[];
  categoriesByLocale?: Record<string, string>;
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
  currency?: string;
  durationMinutes?: number;
  bufferMinutes?: number;
  pricingMode?: TreatmentPricingMode;
  hourlyRateMinorUnits?: number;
  optionId?: string;
  optionLabelByLocale?: Record<string, string>;
};

export type ReservationPublicDto = {
  id: string;
  workspaceId: string;
  startsAt: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "NO_SHOW" | "BLOCKED";
  guestGivenName?: string;
  guestFamilyName?: string;
  guestPhone?: string;
  guestInstagramHandle?: string;
  visitorLocale?: string;
  treatmentSnapshot?: ReservationTreatmentSnapshotDto;
  bookingAnswers?: BookingAnswerDto[];
};