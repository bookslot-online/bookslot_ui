import { addCalendarDays, localDayKey, startOfMonth } from "./calendarRange";

export type MonthCell = {
  key: string;
  date: Date;
  inMonth: boolean;
};

export function parseLocalDayKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function monthGridMonday(anchor: Date): MonthCell[] {
  const from = startOfMonth(anchor);
  const lead = (from.getDay() + 6) % 7;
  const last = new Date(from.getFullYear(), from.getMonth() + 1, 0).getDate();
  const cells: MonthCell[] = [];
  for (let i = 0; i < lead; i++) {
    const date = addCalendarDays(from, i - lead);
    cells.push({ key: localDayKey(date), date, inMonth: false });
  }
  for (let day = 1; day <= last; day++) {
    const date = new Date(from.getFullYear(), from.getMonth(), day);
    cells.push({ key: localDayKey(date), date, inMonth: true });
  }
  while (cells.length % 7 !== 0) {
    const date = addCalendarDays(cells[cells.length - 1]!.date, 1);
    cells.push({ key: localDayKey(date), date, inMonth: false });
  }
  return cells;
}

export function mondayWeekdayLabels(locale: string): string[] {
  const monday = new Date(2026, 10, 16);
  return Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale, { weekday: "short" }).format(addCalendarDays(monday, i)),
  );
}
