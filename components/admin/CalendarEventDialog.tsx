"use client";

import { useEffect, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import {
  nextCancelBookingAction,
  type CancelBookingChoice,
} from "@/lib/bookslot/cancelBookingAction";
import { eventPillStyle, eventStatusLabel } from "@/lib/bookslot/eventStatus";
import { pickOwnerText } from "@/lib/bookslot/localized";
import type { ReservationPublicDto } from "@/lib/bookslot/types";
import { intlLocale } from "@/lib/i18n/bookslotTranslations";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { useTheme } from "@/lib/theme/AppThemeProvider";

const CANCEL_BOOKING_ONLY_CLASS =
  "rounded-full border border-[color-mix(in_srgb,var(--danger)_45%,var(--surface-border))] bg-transparent text-[var(--danger)]";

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
  onStatus: (
    id: string,
    status: ReservationPublicDto["status"],
  ) => void | boolean | Promise<void | boolean>;
  onDelete: (id: string, options?: { immediate?: boolean }) => void | Promise<void>;
}) {
  const t = useBookslotTranslation();
  const { resolvedTheme } = useTheme();
  const { locale } = useAppLocale();
  const dateLocale = intlLocale(locale);
  const ref = useRef<HTMLDialogElement>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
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

  useEffect(() => {
    setCancelOpen(false);
  }, [event?.id]);

  async function applyCancelChoice(choice: CancelBookingChoice) {
    if (!event) return;
    const next = nextCancelBookingAction(choice, event.status);
    setCancelOpen(false);
    const id = event.id;
    if (next.patchCancelled) {
      const ok = await onStatus(id, "CANCELLED");
      if (ok === false) return;
    }
    if (next.deleteReservation) {
      await onDelete(id, { immediate: true });
    }
  }

  const blocked = event?.status === "BLOCKED";
  const title = blocked
    ? event.guestGivenName || t.admin.statusBlocked
    : `${event?.guestGivenName ?? ""} ${event?.guestFamilyName ?? ""}`.trim() || t.admin.eventDetails;
  const service = event ? pickOwnerText(event.treatmentSnapshot?.titlesByLocale) : "";
  const duration = event?.treatmentSnapshot?.durationMinutes;
  const when = event ? formatEventWhen(event.startsAt, duration, dateLocale) : "";
  const statusLabel = event ? eventStatusLabel(event.status, t.admin) : "";

  return (
    <>
    <dialog
      ref={ref}
      className={`app-confirm-dialog${resolvedTheme ? ` ${resolvedTheme}` : ""}`}
      onCancel={(e) => {
        e.preventDefault();
        if (cancelOpen) return;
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
                onClick={() => setCancelOpen(true)}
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
    <ConfirmDialog
      open={Boolean(event) && cancelOpen}
      title={t.admin.cancelBookingTitle}
      body={t.admin.cancelBookingBody}
      cancelLabel={t.admin.cancelBookingKeep}
      extraLabel={t.admin.cancelBookingOnly}
      extraClassName={CANCEL_BOOKING_ONLY_CLASS}
      confirmLabel={t.admin.cancelAndRemove}
      pending={pending}
      onCancel={() => {
        if (!pending) void applyCancelChoice("keep");
      }}
      onExtra={() => {
        if (!pending) void applyCancelChoice("cancel");
      }}
      onConfirm={() => {
        if (!pending) void applyCancelChoice("cancelAndRemove");
      }}
    />
    </>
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
