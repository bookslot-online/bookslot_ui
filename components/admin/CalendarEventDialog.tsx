"use client";

import { useEffect, useRef } from "react";
import { eventPillStyle, eventStatusLabel } from "@/lib/bookslot/eventStatus";
import { pickOwnerText } from "@/lib/bookslot/localized";
import type { ReservationPublicDto } from "@/lib/bookslot/types";
import { intlLocale } from "@/lib/i18n/bookslotTranslations";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { useTheme } from "@/lib/theme/AppThemeProvider";

export function CalendarEventDialog({
  event,
  pending,
  onClose,
  onStatus,
  onDelete,
}: {
  event: ReservationPublicDto | null;
  pending?: boolean;
  onClose: () => void;
  onStatus: (id: string, status: ReservationPublicDto["status"]) => void;
  onDelete: (id: string) => void;
}) {
  const t = useBookslotTranslation();
  const { resolvedTheme } = useTheme();
  const { locale } = useAppLocale();
  const dateLocale = intlLocale(locale);
  const ref = useRef<HTMLDialogElement>(null);
  const open = Boolean(event);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const blocked = event?.status === "BLOCKED";
  const title = blocked
    ? event.guestGivenName || t.admin.statusBlocked
    : `${event?.guestGivenName ?? ""} ${event?.guestFamilyName ?? ""}`.trim() || t.admin.eventDetails;
  const service = event ? pickOwnerText(event.treatmentSnapshot?.titlesByLocale) : "";
  const duration = event?.treatmentSnapshot?.durationMinutes;
  const when = event ? formatEventWhen(event.startsAt, duration, dateLocale) : "";
  const statusLabel = event ? eventStatusLabel(event.status, t.admin) : "";

  return (
    <dialog
      ref={ref}
      className={`app-confirm-dialog${resolvedTheme ? ` ${resolvedTheme}` : ""}`}
      onCancel={(e) => {
        e.preventDefault();
        if (!pending) onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !pending) onClose();
      }}
    >
      {event ? (
        <div className="app-confirm-dialog-panel space-y-3 text-left">
          <p className="text-base font-semibold tracking-tight text-foreground">{t.admin.eventDetails}</p>
          <p className="text-lg font-semibold tracking-tight text-foreground">{title}</p>
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="text-muted-foreground">{t.admin.status}</dt>
              <dd className="mt-1">
                <span style={eventPillStyle(event.status)}>
                  {statusLabel}
                </span>
              </dd>
            </div>
            <Detail label={t.admin.busyBlockDate} value={when} />
            {blocked ? (
              service && service !== title ? <Detail label={t.admin.busyBlockNote} value={service} /> : null
            ) : (
              <>
                {service ? <Detail label={t.admin.serviceName} value={service} /> : null}
                {event.guestPhone ? <Detail label={t.admin.phone} value={event.guestPhone} /> : null}
              </>
            )}
          </dl>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button type="button" className="btn-secondary" disabled={pending} onClick={onClose}>
              {t.common.close}
            </button>
            {event.status === "PENDING" ? (
              <button
                type="button"
                className="btn-primary"
                disabled={pending}
                onClick={() => onStatus(event.id, "CONFIRMED")}
              >
                {t.admin.confirm}
              </button>
            ) : null}
            {event.status !== "CANCELLED" ? (
              <button
                type="button"
                className="btn-ghost"
                style={{ color: "var(--danger)" }}
                disabled={pending}
                onClick={() => onStatus(event.id, "CANCELLED")}
              >
                {t.admin.cancel}
              </button>
            ) : null}
            <button
              type="button"
              className="btn-ghost"
              style={{ color: "var(--danger)" }}
              disabled={pending}
              onClick={() => onDelete(event.id)}
            >
              {t.admin.delete}
            </button>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-foreground">{value}</dd>
    </div>
  );
}

function formatEventWhen(startsAt: string, durationMinutes: number | undefined, dateLocale: string) {
  const start = new Date(startsAt);
  const end = new Date(start);
  if (durationMinutes) end.setMinutes(end.getMinutes() + durationMinutes);
  const day = start.toLocaleDateString(dateLocale, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const from = start.toLocaleTimeString(dateLocale, { hour: "2-digit", minute: "2-digit" });
  const to = end.toLocaleTimeString(dateLocale, { hour: "2-digit", minute: "2-digit" });
  return `${day} · ${from}–${to}`;
}
