import { pickLocalized, pickOwnerText } from "./localized";
import type { TreatmentPublicDto } from "./types";

export type ServiceGroup = {
  key: string;
  label: string;
  items: TreatmentPublicDto[];
};

function categoryLabel(treatment: { categoriesByLocale?: Record<string, string> }, locale?: string): string {
  const map = treatment.categoriesByLocale;
  const raw = locale ? pickLocalized(map, locale) : pickOwnerText(map);
  return raw.trim();
}

export function treatmentCategory(treatment: { categoriesByLocale?: Record<string, string> }, locale?: string): string {
  return categoryLabel(treatment, locale);
}

export function uniqueCategories(
  treatments: { categoriesByLocale?: Record<string, string> }[],
  locale?: string,
): string[] {
  const seen = new Set<string>();
  const labels: string[] = [];
  for (const treatment of treatments) {
    const label = treatmentCategory(treatment, locale);
    if (!label) continue;
    const key = label.toLocaleLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    labels.push(label);
  }
  return labels;
}

export function categoryEquals(a: string, b: string): boolean {
  return a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase();
}

export function treatmentsInCategory<T extends { categoriesByLocale?: Record<string, string> }>(
  treatments: T[],
  name: string,
  locale?: string,
): T[] {
  return treatments.filter((item) => categoryEquals(treatmentCategory(item, locale), name));
}

export function matchesServiceQuery(treatment: TreatmentPublicDto, query: string, locale?: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const title = locale ? pickLocalized(treatment.titlesByLocale, locale) : pickOwnerText(treatment.titlesByLocale);
  const description = locale
    ? pickLocalized(treatment.descriptionsByLocale, locale)
    : pickOwnerText(treatment.descriptionsByLocale);
  const haystack = [title, description, treatmentCategory(treatment, locale)].join(" ").toLowerCase();
  return haystack.includes(needle);
}

export function groupedTreatments(
  treatments: TreatmentPublicDto[],
  uncategorizedLabel: string,
  locale?: string,
): ServiceGroup[] {
  const groups = new Map<string, ServiceGroup>();
  const order: string[] = [];
  for (const treatment of treatments) {
    const label = treatmentCategory(treatment, locale) || uncategorizedLabel;
    const key = label.toLocaleLowerCase();
    if (!groups.has(key)) {
      groups.set(key, { key, label, items: [] });
      order.push(key);
    }
    groups.get(key)!.items.push(treatment);
  }
  return order.map((key) => groups.get(key)!);
}

export function shouldUseServiceCatalog(treatments: TreatmentPublicDto[]): boolean {
  return treatments.length >= 4 || uniqueCategories(treatments).length >= 2;
}
