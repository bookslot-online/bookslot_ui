import { formatDurationForLocale } from "./formatDuration";
import type { AppLocale } from "@/lib/i18n/locales";

export const HOURLY_STEP_MINUTES = 30;
export const MIN_HOURLY_MINUTES = 30;
export const MAX_BOOKABLE_MINUTES = 12 * 60;
export const DEFAULT_HOURLY_MIN_MINUTES = 60;
export const DEFAULT_HOURLY_MAX_MINUTES = 240;

export type TreatmentPricingMode = "FIXED" | "HOURLY";

export type TreatmentPricing = {
  mode: TreatmentPricingMode;
  amountMinorUnits: number;
  durationMinutes?: number;
  minDurationMinutes?: number;
  maxDurationMinutes?: number;
};

export function resolveTreatmentPricing(input: {
  pricing?: TreatmentPricing | null;
  priceMinorUnits?: number;
  durationMinutes?: number;
}): TreatmentPricing {
  if (input.pricing?.mode === "FIXED" || input.pricing?.mode === "HOURLY") {
    return input.pricing;
  }
  return {
    mode: "FIXED",
    amountMinorUnits: input.priceMinorUnits ?? 0,
    durationMinutes: input.durationMinutes ?? 0,
  };
}

export function isHourlyPricing(pricing: TreatmentPricing): boolean {
  return pricing.mode === "HOURLY";
}

export function hourlyDurationOptions(min: number, max: number): number[] {
  const out: number[] = [];
  for (let m = min; m <= max; m += HOURLY_STEP_MINUTES) out.push(m);
  return out;
}

export function quoteHourlyMinorUnits(rateMinorUnits: number, durationMinutes: number): number {
  return Math.round((rateMinorUnits * durationMinutes) / 60);
}

export function quoteTreatmentMinorUnits(pricing: TreatmentPricing, bookedDurationMinutes?: number): number {
  if (!isHourlyPricing(pricing)) return pricing.amountMinorUnits;
  return quoteHourlyMinorUnits(pricing.amountMinorUnits, bookedDurationMinutes ?? pricing.minDurationMinutes ?? 0);
}

export function isValidHourlyRange(minDurationMinutes: number, maxDurationMinutes: number): boolean {
  return (
    hourlyBoundOk(minDurationMinutes) &&
    hourlyBoundOk(maxDurationMinutes) &&
    maxDurationMinutes >= minDurationMinutes
  );
}

function hourlyBoundOk(minutes: number): boolean {
  return (
    minutes >= MIN_HOURLY_MINUTES &&
    minutes <= MAX_BOOKABLE_MINUTES &&
    minutes % HOURLY_STEP_MINUTES === 0
  );
}

export function isValidHourlyDuration(pricing: TreatmentPricing, durationMinutes: number): boolean {
  if (!isHourlyPricing(pricing)) return false;
  const min = pricing.minDurationMinutes ?? 0;
  const max = pricing.maxDurationMinutes ?? 0;
  return durationMinutes >= min && durationMinutes <= max && hourlyBoundOk(durationMinutes);
}

export function hourlyMinMax(pricing: TreatmentPricing): { min: number; max: number } {
  return {
    min: pricing.minDurationMinutes ?? DEFAULT_HOURLY_MIN_MINUTES,
    max: pricing.maxDurationMinutes ?? DEFAULT_HOURLY_MAX_MINUTES,
  };
}

export function catalogPriceAmount(pricing: TreatmentPricing): number {
  return pricing.amountMinorUnits;
}

export function formatDurationRange(minMinutes: number, maxMinutes: number, locale: AppLocale | string): string {
  if (minMinutes === maxMinutes) return formatDurationForLocale(minMinutes, locale);
  return `${formatDurationForLocale(minMinutes, locale)}–${formatDurationForLocale(maxMinutes, locale)}`;
}

export function pricingFromAdminForm(input: {
  mode: TreatmentPricingMode;
  amountMinorUnits: number;
  durationMinutes: number;
  minDurationMinutes: number;
  maxDurationMinutes: number;
}): TreatmentPricing {
  if (input.mode === "HOURLY") {
    return {
      mode: "HOURLY",
      amountMinorUnits: input.amountMinorUnits,
      minDurationMinutes: input.minDurationMinutes,
      maxDurationMinutes: input.maxDurationMinutes,
    };
  }
  return {
    mode: "FIXED",
    amountMinorUnits: input.amountMinorUnits,
    durationMinutes: input.durationMinutes,
  };
}
