import { pickLocaleOverride, pickLocalized, pickOwnerText } from "./localized";
import {
  resolvedServiceCatalogMinCount,
  serviceCatalogIsEnabled,
  type ServiceCatalogLayoutOptions,
} from "./serviceCatalogLayout";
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

/** Admin UI: only the active locale — no cross-locale fallback (avoids ghost groups). */
export function adminTreatmentCategory(
  treatment: { categoriesByLocale?: Record<string, string> },
  locale: string,
): string {
  return (pickLocaleOverride(treatment.categoriesByLocale, locale) ?? "").trim();
}

export function mergeAdminCategoryLocale(
  existing: Record<string, string> | undefined,
  locale: string,
  category: string,
): Record<string, string> {
  const trimmed = category.trim();
  if (!trimmed) {
    return {};
  }
  return { ...(existing ?? {}), [locale]: trimmed };
}

export function uniqueAdminCategories(
  treatments: { categoriesByLocale?: Record<string, string> }[],
  locale: string,
  catalogNames: string[] = [],
): string[] {
  const seen = new Set<string>();
  const labels: string[] = [];
  for (const treatment of treatments) {
    const label = adminTreatmentCategory(treatment, locale);
    if (!label) continue;
    const key = label.toLocaleLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    labels.push(label);
  }
  for (const name of catalogNames) {
    const label = name.trim();
    if (!label) continue;
    const key = label.toLocaleLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    labels.push(label);
  }
  return labels;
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

export function treatmentsInAdminCategory<T extends { categoriesByLocale?: Record<string, string> }>(
  treatments: T[],
  name: string,
  locale: string,
): T[] {
  return treatments.filter((item) => categoryEquals(adminTreatmentCategory(item, locale), name));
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

export function shouldUseServiceCatalog(
  treatments: { categoriesByLocale?: Record<string, string> }[],
  layout?: ServiceCatalogLayoutOptions,
  locale?: string,
): boolean {
  if (!serviceCatalogIsEnabled(layout?.enabled)) {
    return false;
  }
  const minCount = resolvedServiceCatalogMinCount(layout?.minCount);
  return treatments.length >= minCount || uniqueCategories(treatments, locale).length >= 2;
}
