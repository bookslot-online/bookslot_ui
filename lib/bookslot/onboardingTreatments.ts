import { overrideOrNull } from "./currency";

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
    return {
      titlesByLocale: { [locale]: title },
      descriptionsByLocale: { [locale]: "" },
      priceMinorUnits: priceMajorToMinorUnits(draft.priceMajor),
      durationMinutes: Number.parseInt(String(draft.durationMinutes), 10),
      sortIndex: index + 1,
      currency: overrideOrNull(draft.currency, workspaceDefaultCurrency),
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
  }>,
): OnboardingTreatmentDraft[] {
  return items.map((item) => ({
    title: Object.values(item.titlesByLocale ?? {}).find((value) => Boolean(value?.trim())) || "",
    priceMajor: Number.isFinite(item.priceMinorUnits) ? String((item.priceMinorUnits ?? 0) / 100) : "",
    durationMinutes: String(item.durationMinutes ?? 45),
    currency: item.currency ?? undefined,
  }));
}
