import {
  calendarEventGuestLine,
  calendarEventMetaLine,
  calendarEventMonthDetailLine,
  calendarEventServiceLine,
} from "@/lib/bookslot/calendarEventSummary";
import type { ReservationPublicDto } from "@/lib/bookslot/types";

type Layout = "week" | "month" | "list";

export function CalendarEventBlockContent({
  reservation,
  layout,
  blockedLabel,
  locale,
  timeLocale,
  showMeta = true,
}: {
  reservation: ReservationPublicDto;
  layout: Layout;
  blockedLabel: string;
  locale: string;
  timeLocale: string;
  showMeta?: boolean;
}) {
  const guest = calendarEventGuestLine(reservation, blockedLabel);
  const service = calendarEventServiceLine(reservation);
  const blocked = reservation.status === "BLOCKED";
  const meta = calendarEventMetaLine(reservation, timeLocale, locale, {
    includeTime: layout !== "list",
  });
  const serviceOrNote = service && (!blocked || service !== guest) ? service : "";

  if (layout === "month") {
    const compact = calendarEventMonthDetailLine(reservation, timeLocale, locale);
    return (
      <span className="block min-w-0">
        <span className="block truncate font-medium leading-tight">{guest}</span>
        {compact ? (
          <span className="mt-0.5 block truncate text-[9px] leading-tight text-foreground/70">{compact}</span>
        ) : null}
      </span>
    );
  }

  if (layout === "list") {
    const listMeta = calendarEventMetaLine(reservation, timeLocale, locale, { includeTime: false });
    return (
      <span className="block min-w-0 space-y-0.5">
        <span className="block font-medium leading-snug">{guest}</span>
        {serviceOrNote ? (
          <span className="block text-sm leading-snug text-foreground/80">{serviceOrNote}</span>
        ) : null}
        {listMeta ? <span className="block text-xs text-muted-foreground">{listMeta}</span> : null}
      </span>
    );
  }

  return (
    <span className="flex min-h-0 flex-col gap-px leading-snug">
      <span className="line-clamp-1 font-semibold">{guest}</span>
      {serviceOrNote ? (
        <span className="line-clamp-2 text-[10px] font-medium text-foreground/85">{serviceOrNote}</span>
      ) : null}
      {showMeta && meta ? (
        <span className="line-clamp-1 text-[10px] tabular-nums text-foreground/55">{meta}</span>
      ) : null}
    </span>
  );
}