import type { WeeklyHourBlock } from "./types";

const DAY_LABELS_CS = ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"];

export function defaultWeeklyHours(): WeeklyHourBlock[] {
  return [1, 2, 3, 4, 5, 6, 7].map((dayOfWeek) => ({
    dayOfWeek,
    opensAt: dayOfWeek <= 5 ? "09:00" : undefined,
    closesAt: dayOfWeek <= 5 ? "18:00" : undefined,
    closed: dayOfWeek >= 6,
  }));
}

export function normalizeWeeklyHours(blocks?: WeeklyHourBlock[]): WeeklyHourBlock[] {
  const byDay = new Map<number, WeeklyHourBlock>();
  for (const b of blocks ?? []) {
    byDay.set(b.dayOfWeek, b);
  }
  return [1, 2, 3, 4, 5, 6, 7].map((day) => byDay.get(day) ?? { dayOfWeek: day, closed: true });
}

export function formatHourLine(block: WeeklyHourBlock): string {
  const label = DAY_LABELS_CS[(block.dayOfWeek - 1 + 7) % 7] ?? String(block.dayOfWeek);
  if (block.closed) return `${label}: zavřeno`;
  if (block.opensAt && block.closesAt) return `${label}: ${block.opensAt}–${block.closesAt}`;
  return `${label}: —`;
}