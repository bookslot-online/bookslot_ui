"use client";

import { Check, Copy, Instagram, Phone, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import {
  nextCancelBookingAction,
  type CancelBookingChoice,
} from "@/lib/bookslot/cancelBookingAction";
import {
  CANCEL_BOOKING_ONLY_CLASS,
  EVENT_DELETE_OUTLINE_CLASS,
} from "@/lib/bookslot/cancelBookingOnlyClass";
import { eventStatusLabel } from "@/lib/bookslot/eventStatus";
import { eventPillClass } from "@/lib/csp/styleClasses";
import { pickLocalized } from "@/lib/bookslot/localized";
import { clientLanguageLabel } from "@/lib/bookslot/clientLanguage";
import type { ReservationPublicDto } from "@/lib/bookslot/types";
import { intlLocale } from "@/lib/i18n/bookslotTranslations";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { useDialogThemeClass } from "@/lib/theme/AppThemeProvider";
import { BUSY_BLOCK_NOTE_FIELD_READ_CLASS } from "@/components/admin/busyBlockNoteFieldClass";
import { formatPhoneForDisplay, telHref } from "@/lib/phone/callLink";
import { normalizePhoneInput } from "@/lib/phone/phoneVerificationApi";
import { instagramUrl, normalizeSocialHandle } from "@/lib/bookslot/socialLinks";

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
  const dialogTheme = useDialogThemeClass();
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
  const busyNote = blocked ? event?.guestGivenName?.trim() ?? "" : "";
  const title = blocked
    ? busyNote || t.admin.statusBlocked
    : `${event?.guestGivenName ?? ""} ${event?.guestFamilyName ?? ""}`.trim() || t.admin.eventDetails;
  const showBusyNoteBlock = Boolean(busyNote);
  const showGuestTitle = !blocked || !showBusyNoteBlock;
  const service = event ? pickLocalized(event.treatmentSnapshot?.titlesByLocale, locale) : "";
  const optionLabel = event ? pickLocalized(event.treatmentSnapshot?.optionLabelByLocale, locale) : "";
  const duration = event?.treatmentSnapshot?.durationMinutes;
  const when = event ? formatEventWhen(event.startsAt, duration, dateLocale) : "";
  const statusLabel = event ? eventStatusLabel(event.status, t.admin) : "";
  const language = event ? clientLanguageLabel(event.visitorLocale) : "";
  const showCancelAction = event?.status !== "CANCELLED";

  return (
    <>
    <dialog
      ref={ref}
      className={`app-confirm-dialog app-confirm-dialog--sheet${dialogTheme ? ` ${dialogTheme}` : ""}`}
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
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-base font-semibold tracking-tight text-foreground">{t.admin.eventDetails}</p>
              {showGuestTitle ? (
                <p className="mt-1 text-lg font-semibold tracking-tight text-foreground">{title}</p>
              ) : null}
            </div>
            <button
              type="button"
              className="focus-ring inline-flex size-10 shrink-0 items-center justify-center rounded-full text-foreground/70 transition hover:bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)] hover:text-foreground disabled:opacity-40"
              aria-label={t.common.close}
              disabled={pending}
              onClick={onClose}
            >
              <X className="size-4" strokeWidth={1.8} aria-hidden />
            </button>
          </div>
          {showBusyNoteBlock ? (
            <EventNoteField label={t.admin.busyBlockNote} text={busyNote} />
          ) : null}
          <dl className="space-y-2 text-base md:text-sm">
            <div>
              <dt className="text-muted-foreground">{t.admin.status}</dt>
              <dd className="mt-1">
                <span className={eventPillClass(event.status)}>
                  {statusLabel}
                </span>
              </dd>
            </div>
            <Detail label={t.admin.busyBlockDate} value={when} />
            {blocked ? (
              service && service !== busyNote && service !== title ? (
                <Detail label={t.admin.serviceName} value={service} />
              ) : null
            ) : (
              <>
                {service ? <Detail label={t.admin.serviceName} value={service} /> : null}
                {optionLabel ? <Detail label={t.admin.pricingOptionLabel} value={optionLabel} /> : null}
                {event.guestPhone ? (
                  <PhoneDetail
                    label={t.admin.phone}
                    phone={event.guestPhone}
                    callLabel={t.admin.callGuest}
                    copyLabel={t.admin.copyPhone}
                    copiedLabel={t.admin.phoneCopied}
                  />
                ) : null}
                {event.guestInstagramHandle ? (
                  <InstagramDetail
                    label={t.admin.instagram}
                    handle={event.guestInstagramHandle}
                    openLabel={t.admin.openInstagram}
                    copyLabel={t.admin.copyInstagram}
                    copiedLabel={t.admin.phoneCopied}
                  />
                ) : null}
                {language ? <Detail label={t.admin.clientLanguage} value={language} /> : null}
                {event.bookingAnswers?.length ? (
                  <>
                    <dt className="pt-1 text-sm font-semibold text-foreground">{t.admin.bookingAnswers}</dt>
                    {event.bookingAnswers.map((item) => (
                      <Detail
                        key={item.questionId}
                        label={pickLocalized(item.promptByLocale, locale)}
                        value={item.answer}
                      />
                    ))}
                  </>
                ) : null}
              </>
            )}
          </dl>
          <div className="mt-4 space-y-3 border-t border-[var(--surface-border)] pt-4">
            {event.status === "PENDING" ? (
              <button
                type="button"
                className="btn-primary focus-ring min-h-11 w-full"
                disabled={pending}
                onClick={() => onStatus(event.id, "CONFIRMED")}
              >
                {t.admin.confirm}
              </button>
            ) : null}
            <div className={`grid gap-2 ${showCancelAction ? "grid-cols-2" : "grid-cols-1"}`}>
              {showCancelAction ? (
                <button
                  type="button"
                  className={`${CANCEL_BOOKING_ONLY_CLASS} focus-ring w-full`}
                  disabled={pending}
                  onClick={() => setCancelOpen(true)}
                >
                  {t.admin.cancel}
                </button>
              ) : null}
              <button
                type="button"
                className={`${EVENT_DELETE_OUTLINE_CLASS} focus-ring w-full`}
                disabled={pending}
                onClick={() => onDelete(event.id)}
              >
                {t.admin.delete}
              </button>
            </div>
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

function PhoneDetail({
  label,
  phone,
  callLabel,
  copyLabel,
  copiedLabel,
}: {
  label: string;
  phone: string;
  callLabel: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const href = telHref(phone);
  const display = formatPhoneForDisplay(phone);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(id);
  }, [copied]);

  async function copyNumber() {
    const value = normalizePhoneInput(phone);
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="mt-1 flex items-stretch gap-2">
        {href ? (
          <a
            href={href}
            className="focus-ring group flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-2xl border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--foreground)_5%,transparent)] px-3 py-1.5 text-foreground no-underline transition hover:border-[color-mix(in_srgb,var(--accent)_50%,var(--surface-border))] hover:bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] active:scale-[0.99]"
            aria-label={`${callLabel} ${display}`}
          >
            <span
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--accent)_22%,transparent)] text-[color-mix(in_srgb,var(--accent)_88%,var(--foreground))]"
              aria-hidden
            >
              <Phone className="size-3.5" strokeWidth={2} />
            </span>
            <span className="min-w-0 truncate font-medium tabular-nums tracking-tight">{display}</span>
            <span className="ml-auto shrink-0 text-xs font-semibold tracking-wide text-[color-mix(in_srgb,var(--accent)_85%,var(--foreground))]">
              {callLabel}
            </span>
          </a>
        ) : (
          <span className="mt-0.5 text-foreground">{phone}</span>
        )}
        {href ? (
          <button
            type="button"
            className="focus-ring inline-flex size-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--surface-border)] text-foreground/70 transition hover:bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)] hover:text-foreground"
            aria-label={copied ? copiedLabel : copyLabel}
            title={copied ? copiedLabel : copyLabel}
            onClick={() => void copyNumber()}
          >
            {copied ? (
              <Check className="size-4 text-[color-mix(in_srgb,var(--accent)_90%,var(--foreground))]" strokeWidth={2} aria-hidden />
            ) : (
              <Copy className="size-3.5" strokeWidth={1.8} aria-hidden />
            )}
          </button>
        ) : null}
        <span className="sr-only" aria-live="polite">
          {copied ? copiedLabel : ""}
        </span>
      </dd>
    </div>
  );
}

function InstagramDetail({
  label,
  handle,
  openLabel,
  copyLabel,
  copiedLabel,
}: {
  label: string;
  handle: string;
  openLabel: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const href = instagramUrl(handle);
  const id = normalizeSocialHandle(handle);
  const display = id ? `@${id}` : handle;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  async function copyHandle() {
    try {
      await navigator.clipboard.writeText(id || handle);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="mt-1 flex items-stretch gap-2">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="focus-ring group flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-2xl border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--foreground)_5%,transparent)] px-3 py-1.5 text-foreground no-underline transition hover:border-[color-mix(in_srgb,var(--accent)_50%,var(--surface-border))] hover:bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] active:scale-[0.99]"
            aria-label={`${openLabel} ${display}`}
          >
            <span
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--accent)_22%,transparent)] text-[color-mix(in_srgb,var(--accent)_88%,var(--foreground))]"
              aria-hidden
            >
              <Instagram className="size-3.5" strokeWidth={2} />
            </span>
            <span className="min-w-0 truncate font-medium tracking-tight">{display}</span>
            <span className="ml-auto shrink-0 text-xs font-semibold tracking-wide text-[color-mix(in_srgb,var(--accent)_85%,var(--foreground))]">
              {openLabel}
            </span>
          </a>
        ) : (
          <span className="mt-0.5 text-foreground">{display}</span>
        )}
        {href ? (
          <button
            type="button"
            className="focus-ring inline-flex size-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--surface-border)] text-foreground/70 transition hover:bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)] hover:text-foreground"
            aria-label={copied ? copiedLabel : copyLabel}
            title={copied ? copiedLabel : copyLabel}
            onClick={() => void copyHandle()}
          >
            {copied ? (
              <Check className="size-4 text-[color-mix(in_srgb,var(--accent)_90%,var(--foreground))]" strokeWidth={2} aria-hidden />
            ) : (
              <Copy className="size-3.5" strokeWidth={1.8} aria-hidden />
            )}
          </button>
        ) : null}
        <span className="sr-only" aria-live="polite">
          {copied ? copiedLabel : ""}
        </span>
      </dd>
    </div>
  );
}

function EventNoteField({ label, text }: { label: string; text: string }) {
  return (
    <label className="block min-w-0 text-sm text-foreground">
      {label}
      <textarea
        readOnly
        rows={3}
        tabIndex={-1}
        aria-readonly="true"
        className={BUSY_BLOCK_NOTE_FIELD_READ_CLASS}
        value={text}
      />
    </label>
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
