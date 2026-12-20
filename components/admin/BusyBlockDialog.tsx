"use client";

import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { BookingCalendar } from "@/components/salon/booking/BookingCalendar";
import { AppSelect } from "@/components/ui/AppSelect";
import { CheckboxField } from "@/components/ui/Checkbox";
import { ConsentCheckbox } from "@/components/legal/ConsentCheckbox";
import { fetchPatrons } from "@/lib/bookslot/patronsAdminApi";
import { formatPatronDisplayName } from "@/lib/bookslot/patronDisplay";
import { fetchAdminTreatments, type TreatmentAdminDto } from "@/lib/bookslot/treatmentsAdminApi";
import { pickLocalized } from "@/lib/bookslot/localized";
import { hourlyMinMax, isHourlyPricing, resolveTreatmentPricing } from "@/lib/bookslot/treatmentPricing";
import { intlLocale } from "@/lib/i18n/bookslotTranslations";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";
import { useTheme } from "@/lib/theme/AppThemeProvider";
import { BUSY_BLOCK_NOTE_FIELD_EDIT_CLASS } from "@/components/admin/busyBlockNoteFieldClass";

export type BusyBlockDraft = {
  date: string;
  from: string;
  to: string;
};

export type CalendarEventKind = "reservation" | "busy";

const NEW_CLIENT = "__new__";

export type CalendarEventSavePayload = BusyBlockDraft & {
  kind: CalendarEventKind;
  note: string;
  repeatWeeks: number;
  patronId: string;
  treatmentId: string;
  newClient?: { givenName: string; familyName: string; phone: string; staffAttestedConsentAt: string };
};

export function BusyBlockDialog({
  open,
  workspaceId,
  draft,
  pending,
  error,
  onClose,
  onSave,
}: {
  open: boolean;
  workspaceId: string;
  draft: BusyBlockDraft;
  pending?: boolean;
  error?: string | null;
  onClose: () => void;
  onSave: (payload: CalendarEventSavePayload) => void;
}) {
  const t = useBookslotTranslation();
  const { resolvedTheme } = useTheme();
  const { locale } = useAppLocale();
  const dateLocale = intlLocale(locale);
  const dateLabelId = useId();
  const clientLabelId = useId();
  const serviceLabelId = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const [kind, setKind] = useState<CalendarEventKind>("reservation");
  const [date, setDate] = useState(draft.date);
  const [from, setFrom] = useState(draft.from);
  const [to, setTo] = useState(draft.to);
  const [note, setNote] = useState("");
  const [repeat, setRepeat] = useState(false);
  const [weeks, setWeeks] = useState("4");
  const [patronId, setPatronId] = useState("");
  const [treatmentId, setTreatmentId] = useState("");
  const [newGivenName, setNewGivenName] = useState("");
  const [newFamilyName, setNewFamilyName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [staffConsent, setStaffConsent] = useState(false);
  const [timeError, setTimeError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const patronsQuery = useQuery({
    queryKey: ["bookslot", "patrons", workspaceId],
    queryFn: () => fetchPatrons(workspaceId),
    enabled: open && Boolean(workspaceId),
  });
  const treatmentsQuery = useQuery({
    queryKey: ["bookslot", "treatments", workspaceId],
    queryFn: () => fetchAdminTreatments(workspaceId),
    enabled: open && Boolean(workspaceId),
  });
  const patrons = patronsQuery.data ?? [];
  const treatments = treatmentsQuery.data ?? [];

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      setKind("reservation");
      setDate(draft.date);
      setFrom(draft.from);
      setTo(draft.to);
      setNote("");
      setRepeat(false);
      setWeeks("4");
      setPatronId("");
      setTreatmentId("");
      setNewGivenName("");
      setNewFamilyName("");
      setNewPhone("");
      setStaffConsent(false);
      setTimeError(null);
      setFormError(null);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, draft]);

  function applyTreatmentDuration(nextFrom: string, nextTreatmentId: string) {
    const treatment = treatments.find((item) => item.id === nextTreatmentId);
    if (!treatment || !isCompleteClock(nextFrom)) return;
    setTo(addClockMinutes(nextFrom, defaultBlockMinutes(treatment)));
  }

  return (
    <dialog
      ref={ref}
      className={`app-confirm-dialog app-confirm-dialog--sheet${resolvedTheme ? ` ${resolvedTheme}` : ""}`}
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !pending) onClose();
      }}
    >
      {open ? (
        <form
          className="app-confirm-dialog-panel app-event-dialog-panel space-y-3 text-left"
          onSubmit={(event) => {
            event.preventDefault();
            const nextFrom = completeClock(from);
            const nextTo = completeClock(to);
            setFrom(nextFrom);
            setTo(nextTo);
            if (!isCompleteClock(nextFrom) || !isCompleteClock(nextTo)) {
              setTimeError(t.admin.busyBlockTimeInvalid);
              return;
            }
            if (clockMinutes(nextTo) - clockMinutes(nextFrom) < 15) {
              setTimeError(t.admin.busyBlockTimeOrder);
              return;
            }
            if (kind === "reservation") {
              if (!patronId) {
                setFormError(t.admin.clientRequired);
                return;
              }
              if (patronId === NEW_CLIENT) {
                if (!newGivenName.trim()) {
                  setFormError(t.admin.givenName);
                  return;
                }
                if (!newPhone.trim()) {
                  setFormError(t.admin.phoneRequired);
                  return;
                }
                if (!staffConsent) {
                  return;
                }
              }
              if (!treatmentId) {
                setFormError(t.admin.serviceRequired);
                return;
              }
            }
            setTimeError(null);
            setFormError(null);
            onSave({
              kind,
              date,
              from: nextFrom,
              to: nextTo,
              note: note.trim(),
              repeatWeeks: kind === "busy" && repeat ? Math.min(12, Math.max(1, Number(weeks) || 1)) : 1,
              patronId: patronId === NEW_CLIENT ? "" : patronId,
              treatmentId,
              newClient:
                kind === "reservation" && patronId === NEW_CLIENT
                  ? {
                      givenName: newGivenName.trim(),
                      familyName: newFamilyName.trim(),
                      phone: newPhone.trim(),
                      staffAttestedConsentAt: new Date().toISOString(),
                    }
                  : undefined,
            });
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-base font-semibold tracking-tight text-foreground">{t.admin.busyBlockAdd}</p>
            <button
              type="button"
              className="focus-ring inline-flex size-8 shrink-0 items-center justify-center rounded-full text-foreground/70 transition hover:bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)] hover:text-foreground disabled:opacity-40"
              aria-label={t.common.close}
              disabled={pending}
              onClick={onClose}
            >
              <X className="size-4" strokeWidth={1.8} aria-hidden />
            </button>
          </div>
          <div className="control-pill text-xs">
            <button
              type="button"
              data-active={kind === "reservation" ? "true" : "false"}
              className="focus-ring"
              onClick={() => {
                setKind("reservation");
                setFormError(null);
              }}
            >
              {t.admin.eventKindReservation}
            </button>
            <button
              type="button"
              data-active={kind === "busy" ? "true" : "false"}
              className="focus-ring"
              onClick={() => {
                setKind("busy");
                setFormError(null);
              }}
            >
              {t.admin.eventKindBusy}
            </button>
          </div>
          <p className="text-sm text-muted-foreground">
            {kind === "reservation" ? t.admin.eventKindReservationHint : t.admin.busyBlockHint}
          </p>
          {error ? <p className="text-sm" style={{ color: "var(--danger)" }}>{error}</p> : null}
          {formError ? <p className="text-sm" style={{ color: "var(--danger)" }}>{formError}</p> : null}
          {kind === "reservation" ? (
            <>
              <div className="block text-sm text-foreground">
                <p id={clientLabelId}>{t.admin.selectClient}</p>
                <AppSelect
                  className="mt-1"
                  value={patronId}
                  placeholder={t.admin.chooseClient}
                  labelledBy={clientLabelId}
                  options={[
                    { value: NEW_CLIENT, label: t.admin.newClient },
                    ...patrons.map((patron) => ({
                      value: patron.id,
                      label: formatPatronDisplayName(patron.givenName, patron.familyName),
                    })),
                  ]}
                  onChange={(next) => {
                    setPatronId(next);
                    setFormError(null);
                  }}
                />
              </div>
              {patronId === NEW_CLIENT ? (
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-sm text-foreground">
                    {t.admin.givenName}
                    <input
                      className="field-control mt-1 w-full"
                      value={newGivenName}
                      autoComplete="given-name"
                      onChange={(e) => {
                        setNewGivenName(e.target.value);
                        setFormError(null);
                      }}
                    />
                  </label>
                  <label className="text-sm text-foreground">
                    {t.admin.familyName}
                    <input
                      className="field-control mt-1 w-full"
                      value={newFamilyName}
                      autoComplete="family-name"
                      onChange={(e) => setNewFamilyName(e.target.value)}
                    />
                  </label>
                  <label className="col-span-2 text-sm text-foreground">
                    {t.admin.phone}
                    <input
                      className="field-control mt-1 w-full"
                      value={newPhone}
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder={t.admin.phonePlaceholder}
                      onChange={(e) => {
                        setNewPhone(e.target.value);
                        setFormError(null);
                      }}
                    />
                  </label>
                  <div className="col-span-2">
                    <ConsentCheckbox
                      id="calendar-new-client-consent"
                      checked={staffConsent}
                      onChange={setStaffConsent}
                    >
                      {t.admin.clientConsent}
                    </ConsentCheckbox>
                  </div>
                </div>
              ) : null}
              {patrons.length === 0 && patronId !== NEW_CLIENT && !patronsQuery.isLoading ? (
                <p className="text-sm text-muted-foreground">{t.admin.noClientsForEvent}</p>
              ) : null}
              <div className="block text-sm text-foreground">
                <p id={serviceLabelId}>{t.admin.selectService}</p>
                <AppSelect
                  className="mt-1"
                  value={treatmentId}
                  placeholder={t.admin.chooseService}
                  labelledBy={serviceLabelId}
                  options={treatments.map((treatment) => ({
                    value: treatment.id,
                    label: pickLocalized(treatment.titlesByLocale, locale) || treatment.id,
                    detail: treatment.published
                      ? `${defaultBlockMinutes(treatment)} min`
                      : `${defaultBlockMinutes(treatment)} min · ${t.admin.hidden}`,
                  }))}
                  onChange={(nextId) => {
                    setTreatmentId(nextId);
                    setFormError(null);
                    applyTreatmentDuration(from, nextId);
                  }}
                />
              </div>
              {treatments.length === 0 && !treatmentsQuery.isLoading ? (
                <p className="text-sm text-muted-foreground">{t.admin.noServicesForEvent}</p>
              ) : null}
            </>
          ) : null}
          <div className="block text-sm text-foreground">
            <p id={dateLabelId}>{t.admin.busyBlockDate}</p>
            <div className="mt-1">
              <BookingCalendar
                compact
                value={date}
                locale={dateLocale}
                labelledBy={dateLabelId}
                onChange={setDate}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm text-foreground">
              {t.admin.busyBlockFrom}
              <input
                required
                className="field-control mt-1 w-full tabular-nums"
                value={from}
                placeholder="10:00"
                inputMode="numeric"
                autoComplete="off"
                maxLength={5}
                aria-invalid={timeError ? true : undefined}
                onChange={(e) => {
                  setTimeError(null);
                  const nextFrom = maskClock(e.target.value);
                  setFrom(nextFrom);
                  if (kind === "reservation" && treatmentId) {
                    applyTreatmentDuration(completeClock(nextFrom) || nextFrom, treatmentId);
                  }
                }}
                onBlur={() => {
                  const nextFrom = completeClock(from) || from;
                  setFrom(nextFrom);
                  if (kind === "reservation" && treatmentId) {
                    applyTreatmentDuration(nextFrom, treatmentId);
                  }
                }}
              />
            </label>
            <label className="text-sm text-foreground">
              {t.admin.busyBlockTo}
              <input
                required
                className="field-control mt-1 w-full tabular-nums"
                value={to}
                placeholder="11:00"
                inputMode="numeric"
                autoComplete="off"
                maxLength={5}
                aria-invalid={timeError ? true : undefined}
                onChange={(e) => {
                  setTimeError(null);
                  setTo(maskClock(e.target.value));
                }}
                onBlur={() => setTo(completeClock(to) || to)}
              />
            </label>
          </div>
          {timeError ? <p className="text-sm" style={{ color: "var(--danger)" }}>{timeError}</p> : null}
          {kind === "busy" ? (
            <>
              <label className="block text-sm text-foreground">
                {t.admin.busyBlockNote}
                <textarea
                  rows={3}
                  className={BUSY_BLOCK_NOTE_FIELD_EDIT_CLASS}
                  value={note}
                  placeholder={t.admin.busyBlockNotePlaceholder}
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
              <CheckboxField
                labelClassName="flex cursor-pointer items-center gap-2 text-sm text-foreground"
                checked={repeat}
                onChange={(e) => setRepeat(e.target.checked)}
                label={t.admin.busyBlockRepeat}
              />
              {repeat ? (
                <label className="block text-sm text-foreground">
                  {t.admin.busyBlockWeeks}
                  <input
                    className="field-control mt-1 w-24"
                    value={weeks}
                    inputMode="numeric"
                    min={1}
                    max={12}
                    onChange={(e) => setWeeks(e.target.value)}
                  />
                </label>
              ) : null}
            </>
          ) : null}
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button type="button" className="btn-secondary" disabled={pending} onClick={onClose}>
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={pending || (kind === "reservation" && patronId === NEW_CLIENT && !staffConsent)}
            >
              {pending ? "…" : t.admin.busyBlockAdd}
            </button>
          </div>
        </form>
      ) : null}
    </dialog>
  );
}

function defaultBlockMinutes(treatment: TreatmentAdminDto) {
  const pricing = resolveTreatmentPricing(treatment);
  return isHourlyPricing(pricing) ? hourlyMinMax(pricing).min : treatment.durationMinutes;
}

function maskClock(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  const hourTens = digits[0] && Number(digits[0]) > 2 ? "2" : (digits[0] ?? "");
  const hourOnes =
    hourTens === "2" && digits[1] && Number(digits[1]) > 3 ? "3" : (digits[1] ?? "");
  const minuteTens = digits[2] && Number(digits[2]) > 5 ? "5" : (digits[2] ?? "");
  const minuteOnes = digits[3] ?? "";
  const hour = `${hourTens}${hourOnes}`;
  const minute = `${minuteTens}${minuteOnes}`;
  if (!hour) return "";
  if (!minute) return hour.length === 2 ? `${hour}:` : hour;
  return `${hour}:${minute}`;
}

function completeClock(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length === 0) return "";
  if (digits.length <= 2) return maskClock(`${digits.padStart(2, "0")}00`);
  return maskClock(digits.padEnd(4, "0"));
}

function isCompleteClock(value: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function clockMinutes(value: string) {
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
}

function addClockMinutes(clock: string, minutes: number) {
  const total = Math.min(23 * 60 + 59, Math.max(0, clockMinutes(clock) + minutes));
  const hour = Math.floor(total / 60);
  const minute = total % 60;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}
