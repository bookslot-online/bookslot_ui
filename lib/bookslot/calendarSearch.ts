export const CALENDAR_FILTERS = [
  "pending",
  "all",
  "confirmed",
  "cancelled",
  "no_show",
  "blocked",
] as const;

export type CalendarFilter = (typeof CALENDAR_FILTERS)[number];

export type ParsedCalendarSearch = {
  filter: CalendarFilter;
  eventId: string | null;
  at: Date | null;
};

export type DeepLinkApplyResult = {
  anchor: Date | null;
  selectedId: string | null;
  openDialog: boolean;
};

const FILTER_SET = new Set<string>(CALENDAR_FILTERS);

function isCalendarFilter(value: string | null): value is CalendarFilter {
  return Boolean(value && FILTER_SET.has(value));
}

function parseAt(raw: string | null): Date | null {
  if (!raw) return null;
  const ms = Date.parse(raw);
  if (Number.isNaN(ms)) return null;
  return new Date(ms);
}

export function parseCalendarSearchParams(params: Pick<URLSearchParams, "get">): ParsedCalendarSearch {
  const filterRaw = params.get("filter");
  const eventRaw = params.get("event");
  return {
    filter: isCalendarFilter(filterRaw) ? filterRaw : "pending",
    eventId: eventRaw?.trim() ? eventRaw.trim() : null,
    at: parseAt(params.get("at")),
  };
}

export function shouldApplyAnchorFromSearch(
  prevAt: string | null,
  nextAt: string | null,
  prevEvent: string | null,
  nextEvent: string | null,
): boolean {
  return prevAt !== nextAt || prevEvent !== nextEvent;
}

export function applyDeepLink(
  parsed: Pick<ParsedCalendarSearch, "eventId" | "at">,
  reservations: ReadonlyArray<{ id: string }>,
): DeepLinkApplyResult {
  const found = parsed.eventId ? reservations.find((r) => r.id === parsed.eventId) : undefined;
  return {
    anchor: parsed.at,
    selectedId: found?.id ?? null,
    openDialog: Boolean(found),
  };
}

export function reservationStatusForFilter(
  filter: CalendarFilter,
): "ALL" | "PENDING" | "CONFIRMED" | "CANCELLED" | "NO_SHOW" | "BLOCKED" {
  switch (filter) {
    case "pending":
      return "PENDING";
    case "all":
      return "ALL";
    case "confirmed":
      return "CONFIRMED";
    case "cancelled":
      return "CANCELLED";
    case "no_show":
      return "NO_SHOW";
    case "blocked":
      return "BLOCKED";
  }
}
