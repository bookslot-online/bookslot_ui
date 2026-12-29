import { formatMinorUnits } from "./localized";
import { formatDurationForLocale } from "./formatDuration";
import {
  catalogPriceAmount,
  formatDurationRange,
  hourlyMinMax,
  isHourlyPricing,
  isOptionPricing,
  optionDurationRange,
  optionPriceRange,
  type TreatmentPricing,
} from "./treatmentPricing";
import type { AppLocale } from "@/lib/i18n/locales";

export function catalogPriceLabel(
  pricing: TreatmentPricing,
  currency: string,
  intl: string,
  perHourSuffix: string,
): string {
  if (isOptionPricing(pricing)) {
    const { min, max } = optionPriceRange(pricing);
    const low = formatMinorUnits(min, currency, intl);
    if (min === max) return low;
    return `${low}–${formatMinorUnits(max, currency, intl)}`;
  }
  const amount = formatMinorUnits(catalogPriceAmount(pricing), currency, intl);
  return isHourlyPricing(pricing) ? `${amount} ${perHourSuffix}` : amount;
}

export function catalogDurationLabel(pricing: TreatmentPricing, locale: AppLocale): string {
  if (isHourlyPricing(pricing)) {
    const { min, max } = hourlyMinMax(pricing);
    return formatDurationRange(min, max, locale);
  }
  if (isOptionPricing(pricing)) {
    const { min, max } = optionDurationRange(pricing);
    return formatDurationRange(min, max, locale);
  }
  return formatDurationForLocale(pricing.durationMinutes ?? 0, locale);
}
