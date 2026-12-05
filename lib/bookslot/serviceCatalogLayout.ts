export const DEFAULT_SERVICE_CATALOG_MIN_COUNT = 4;
export const MIN_SERVICE_CATALOG_MIN_COUNT = 2;
export const MAX_SERVICE_CATALOG_MIN_COUNT = 99;

export const SERVICE_CATALOG_DETAIL_SIZES = ["compact", "standard", "spacious"] as const;
export type ServiceCatalogDetailSize = (typeof SERVICE_CATALOG_DETAIL_SIZES)[number];
export const DEFAULT_SERVICE_CATALOG_DETAIL_SIZE: ServiceCatalogDetailSize = "standard";

export type ServiceCatalogLayoutOptions = {
  enabled?: boolean | null;
  minCount?: number | null;
  detailSize?: ServiceCatalogDetailSize | string | null;
};

export function resolvedServiceCatalogDetailSize(detailSize?: ServiceCatalogDetailSize | string | null): ServiceCatalogDetailSize {
  const raw = detailSize?.trim().toLowerCase();
  if (raw === "compact" || raw === "s") return "compact";
  if (raw === "spacious" || raw === "l") return "spacious";
  if (raw === "standard" || raw === "m") return "standard";
  return DEFAULT_SERVICE_CATALOG_DETAIL_SIZE;
}

export function serviceCatalogIsEnabled(enabled?: boolean | null): boolean {
  return enabled !== false;
}

export function resolvedServiceCatalogMinCount(minCount?: number | null): number {
  if (minCount == null || !Number.isFinite(minCount)) {
    return DEFAULT_SERVICE_CATALOG_MIN_COUNT;
  }
  return Math.min(MAX_SERVICE_CATALOG_MIN_COUNT, Math.max(MIN_SERVICE_CATALOG_MIN_COUNT, Math.round(minCount)));
}