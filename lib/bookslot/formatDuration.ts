import { normalizeAppLocale, type AppLocale } from "@/lib/i18n/locales";

const UNITS: Record<AppLocale, { hours: string; minutes: string }> = {
  uk: { hours: "год", minutes: "хв" },
  ru: { hours: "ч", minutes: "мин" },
  en: { hours: "h", minutes: "min" },
  de: { hours: "Std", minutes: "Min" },
  fr: { hours: "h", minutes: "min" },
  es: { hours: "h", minutes: "min" },
  "pt-BR": { hours: "h", minutes: "min" },
  cs: { hours: "h", minutes: "min" },
  pl: { hours: "godz", minutes: "min" },
};

export function splitDuration(totalMinutes: number): { hours: number; minutes: number } {
  const safe = Math.max(0, Math.round(Number.isFinite(totalMinutes) ? totalMinutes : 0));
  return { hours: Math.floor(safe / 60), minutes: safe % 60 };
}

export function combineDurationExact(hours: number, minutes: number): number {
  const h = Math.max(0, Math.floor(hours) || 0);
  const m = Math.max(0, Math.floor(minutes) || 0);
  return h * 60 + m;
}

export function combineDuration(hours: number, minutes: number): number {
  return Math.max(15, combineDurationExact(hours, minutes));
}

export function combineBufferMinutes(hours: number, minutes: number): number {
  const h = Math.max(0, Math.floor(hours) || 0);
  const m = Math.max(0, Math.floor(minutes) || 0);
  return Math.min(12 * 60, Math.max(0, h * 60 + m));
}

export function formatDurationForLocale(totalMinutes: number, locale: AppLocale | string): string {
  const units = UNITS[normalizeAppLocale(locale)];
  const { hours, minutes } = splitDuration(totalMinutes);
  if (hours > 0 && minutes > 0) return `${hours} ${units.hours} ${minutes} ${units.minutes}`;
  if (hours > 0) return `${hours} ${units.hours}`;
  return `${minutes} ${units.minutes}`;
}
