import type { ReservationPublicDto } from "./types";

const DAY_LABELS = ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"];

export function startOfWeekMonday(base = new Date()): Date {
  const d = new Date(base);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  const diff = (day + 6) % 7;
  d.setDate(d.getDate() - diff);
  return d;
}

export function weekRangeIso(base = new Date()): { from: string; to: string; days: Date[] } {
  const start = startOfWeekMonday(base);
  const days: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const day = new Date(start);
    day.setDate(start.getDate() + i);
    days.push(day);
  }
  const end = new Date(start);
  end.setDate(start.getDate() + 7);
  return { from: start.toISOString(), to: end.toISOString(), days };
}

export function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function groupByDay(
  items: ReservationPublicDto[],
  days: Date[],
): Record<string, ReservationPublicDto[]> {
  const map: Record<string, ReservationPublicDto[]> = {};
  for (const d of days) {
    map[dayKey(d)] = [];
  }
  for (const r of items) {
    const k = r.startsAt.slice(0, 10);
    if (map[k]) {
      map[k].push(r);
    }
  }
  for (const k of Object.keys(map)) {
    map[k].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  }
  return map;
}

export function dayLabel(index: number, date: Date): string {
  return `${DAY_LABELS[index]} ${date.getDate()}.${date.getMonth() + 1}.`;
}