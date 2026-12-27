const TIME_PATTERN = /^(\d{1,2}):(\d{2})$/;
const MINUTE_STEP = 15;
const HOURS_IN_DAY = 24;
const MINUTES_IN_HOUR = 60;

export function parseClockTime(value: string | undefined | null): { hour: number; minute: number } | null {
  if (!value) return null;
  const match = TIME_PATTERN.exec(value.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return null;
  if (hour < 0 || hour >= HOURS_IN_DAY) return null;
  if (minute < 0 || minute >= MINUTES_IN_HOUR) return null;
  return { hour, minute };
}

export function formatClockTime(hour: number, minute: number): string {
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

export const CLOCK_HOURS: readonly number[] = Array.from({ length: HOURS_IN_DAY }, (_, index) => index);

export function clockHours(): readonly number[] {
  return CLOCK_HOURS;
}

export function clockMinutes(extra?: number): number[] {
  const steps = Array.from({ length: MINUTES_IN_HOUR / MINUTE_STEP }, (_, index) => index * MINUTE_STEP);
  if (extra == null || steps.includes(extra) || extra < 0 || extra >= MINUTES_IN_HOUR) {
    return steps;
  }
  return [...steps, extra].sort((left, right) => left - right);
}
