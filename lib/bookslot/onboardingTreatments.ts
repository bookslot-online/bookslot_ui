import { overrideOrNull } from "./currency";
import { isHourlyPricing, resolveTreatmentPricing, type TreatmentPricing } from "./treatmentPricing";

export type OnboardingTreatmentDraft = {
  id?: string;
  title: string;
  priceMajor: string;
  durationMinutes: string;
  currency?: string;
};

export type OnboardingTreatmentPayload = {
  titlesByLocale: Record<string, string>;
  descriptionsByLocale: Record<string, string>;
  priceMinorUnits: number;
  durationMinutes: number;
  sortIndex: number;
  currency?: string | null;
  pricing: { mode: "FIXED"; amountMinorUnits: number; durationMinutes: number };
};

export function priceMajorToMinorUnits(major: string | number): number {
  const normalized = typeof major === "string" ? major.trim().replace(",", ".") : major;
  return Math.round(Number(normalized) * 100);
}

export function toOnboardingTreatments(
  drafts: OnboardingTreatmentDraft[],
  workspaceDefaultCurrency = "CZK",
  sourceLocale = "uk",
): OnboardingTreatmentPayload[] {
  const locale = sourceLocale.trim() || "uk";
  return drafts.map((draft, index) => {
    const title = draft.title.trim();
    const priceMinorUnits = priceMajorToMinorUnits(draft.priceMajor);
    const durationMinutes = Number.parseInt(String(draft.durationMinutes), 10);
    return {
      titlesByLocale: { [locale]: title },
      descriptionsByLocale: { [locale]: "" },
      priceMinorUnits,
      durationMinutes,
      sortIndex: index + 1,
      currency: overrideOrNull(draft.currency, workspaceDefaultCurrency),
      pricing: { mode: "FIXED", amountMinorUnits: priceMinorUnits, durationMinutes },
    };
  });
}

export function isCompleteOnboardingTreatment(draft: OnboardingTreatmentDraft): boolean {
  const title = draft.title.trim();
  const minor = priceMajorToMinorUnits(draft.priceMajor);
  const duration = Number.parseInt(String(draft.durationMinutes), 10);
  return Boolean(title) && Number.isFinite(minor) && minor > 0 && Number.isFinite(duration) && duration > 0;
}

export function draftsFromAdminTreatments(
  items: Array<{
    titlesByLocale?: Record<string, string>;
    priceMinorUnits?: number;
    durationMinutes?: number;
    currency?: string | null;
    pricing?: TreatmentPricing | null;
  }>,
): OnboardingTreatmentDraft[] {
  return items.map((item) => {
    const pricing = resolveTreatmentPricing(item);
    const amountMinorUnits = pricing.amountMinorUnits;
    const durationMinutes = isHourlyPricing(pricing)
      ? (pricing.minDurationMinutes ?? item.durationMinutes ?? 45)
      : (pricing.durationMinutes ?? item.durationMinutes ?? 45);
    return {
      title: Object.values(item.titlesByLocale ?? {}).find((value) => Boolean(value?.trim())) || "",
      priceMajor: Number.isFinite(amountMinorUnits) ? String(amountMinorUnits / 100) : "",
      durationMinutes: String(durationMinutes),
      currency: item.currency ?? undefined,
    };
  });
}
