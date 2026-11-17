export type OnboardingTreatmentDraft = {
  id?: string;
  title: string;
  priceMajor: string;
  durationMinutes: string;
};

export type OnboardingTreatmentPayload = {
  titlesByLocale: { uk: string; en: string };
  descriptionsByLocale: { uk: string; en: string };
  priceMinorUnits: number;
  durationMinutes: number;
  sortIndex: number;
};

export function priceMajorToMinorUnits(major: string | number): number {
  const normalized = typeof major === "string" ? major.trim().replace(",", ".") : major;
  return Math.round(Number(normalized) * 100);
}

export function toOnboardingTreatments(drafts: OnboardingTreatmentDraft[]): OnboardingTreatmentPayload[] {
  return drafts.map((draft, index) => {
    const title = draft.title.trim();
    return {
      titlesByLocale: { uk: title, en: title },
      descriptionsByLocale: { uk: "", en: "" },
      priceMinorUnits: priceMajorToMinorUnits(draft.priceMajor),
      durationMinutes: Number.parseInt(String(draft.durationMinutes), 10),
      sortIndex: index + 1,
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
  items: Array<{ titlesByLocale?: Record<string, string>; priceMinorUnits?: number; durationMinutes?: number }>,
): OnboardingTreatmentDraft[] {
  return items.map((item) => ({
    title: item.titlesByLocale?.uk || item.titlesByLocale?.en || "",
    priceMajor: Number.isFinite(item.priceMinorUnits) ? String((item.priceMinorUnits ?? 0) / 100) : "",
    durationMinutes: String(item.durationMinutes ?? 45),
  }));
}
