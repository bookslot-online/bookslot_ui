"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type { TreatmentPublicDto } from "@/lib/bookslot/types";
import { formatMinorUnits, pickLocalized } from "@/lib/bookslot/localized";
import { toReservationStartsAt } from "@/lib/bookslot/datetime";
import { requestReservation } from "@/lib/bookslot/reservationsApi";
import { mapReservationError } from "@/lib/bookslot/mapReservationError";
import { maxBookingDateLocal, minBookingDateLocal } from "@/lib/bookslot/minBookingDate";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import type { AppLocale } from "@/lib/i18n/locales";

type Step = "service" | "datetime" | "contact" | "done";

export function BookingSheet({
  treatments,
  workspaceId,
  locale,
  copy,
  initialTreatmentId,
  bookingLeadDays = 14,
  onClose,
}: {
  treatments: TreatmentPublicDto[];
  workspaceId: string;
  locale: AppLocale;
  copy: UiCopy;
  initialTreatmentId: string | null;
  bookingLeadDays?: number;
  onClose: () => void;
}) {
  const [step, setStep] = useState<Step>(() => (initialTreatmentId ? "datetime" : "service"));
  const [treatmentId, setTreatmentId] = useState<string | null>(initialTreatmentId);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [givenName, setGivenName] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [reservationId, setReservationId] = useState<string | null>(null);

  const selected = treatments.find((t) => t.id === treatmentId);

  async function submitReservation() {
    if (!selected || !treatmentId) return;
    setError(null);
    setPending(true);
    try {
      const startsAt = toReservationStartsAt(date, time);
      const res = await requestReservation({
        workspaceId,
        treatmentId,
        startsAt,
        guestGivenName: givenName,
        guestFamilyName: familyName,
        guestPhone: phone,
        visitorLocale: locale,
      });
      setReservationId(res.id);
      setStep("done");
    } catch (e) {
      const raw = e instanceof Error ? e.message : "booking_failed";
      setError(mapReservationError(raw, copy));
    } finally {
      setPending(false);
    }
  }

  const steps: { id: Step; label: string }[] = [
    { id: "service", label: copy.stepPickService },
    { id: "datetime", label: copy.stepPickTime },
    { id: "contact", label: copy.stepYourDetails },
  ];

  const stepIndex = step === "done" ? 3 : steps.findIndex((s) => s.id === step);

  return (
    <div
      className="salon-dialog-panel flex max-h-[92dvh] w-full flex-col bg-[var(--background)] shadow-2xl md:max-h-[85vh] md:max-w-lg md:rounded-3xl"
      onClick={(e) => e.stopPropagation()}
      role="document"
    >
      <header className="flex shrink-0 items-center justify-between border-b border-[var(--surface-border)] px-5 py-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{copy.booking}</p>
          {selected && step !== "service" && (
            <p className="mt-0.5 text-sm font-medium">{pickLocalized(selected.titlesByLocale, locale)}</p>
          )}
        </div>
        <button type="button" className="btn-ghost focus-ring p-2" aria-label={copy.ariaClose} onClick={onClose}>
          <X size={20} />
        </button>
      </header>

      {step !== "done" && (
        <nav className="shrink-0 border-b border-[var(--surface-border)] px-5 py-3" aria-label={copy.ariaProgress}>
          <ol className="flex gap-2">
            {steps.map((s, i) => {
              const done = i < stepIndex;
              const current = s.id === step;
              return (
                <li
                  key={s.id}
                  className={`flex-1 rounded-lg px-2 py-2 text-center text-[0.65rem] font-semibold leading-tight sm:text-xs ${
                    current
                      ? "bg-[color-mix(in_srgb,var(--accent)_16%,var(--surface))] text-[var(--foreground)]"
                      : done
                        ? "text-[var(--accent)]"
                        : "text-muted-foreground"
                  }`}
                  aria-current={current ? "step" : undefined}
                >
                  {s.label}
                </li>
              );
            })}
          </ol>
        </nav>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6">
        {step === "service" && (
          <ul className="space-y-2">
            {treatments.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  className="salon-service-pick focus-ring w-full rounded-2xl border border-[var(--surface-border)] bg-[var(--surface)] px-4 py-4 text-left"
                  onClick={() => {
                    setTreatmentId(t.id);
                    setStep("datetime");
                  }}
                >
                  <span className="font-semibold">{pickLocalized(t.titlesByLocale, locale)}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {formatMinorUnits(t.priceMinorUnits)} · {t.durationMinutes} {copy.durationUnit}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {step === "datetime" && selected && (
          <div className="space-y-5">
            <button type="button" className="text-sm font-medium text-[var(--accent)]" onClick={() => setStep("service")}>
              ← {copy.changeService}
            </button>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium">
                {copy.date}
                <input
                  type="date"
                  className="field-control focus-ring mt-1.5"
                  min={minBookingDateLocal()}
                  max={maxBookingDateLocal(bookingLeadDays)}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </label>
              <label className="block text-sm font-medium">
                {copy.time}
                <input type="time" className="field-control focus-ring mt-1.5" value={time} onChange={(e) => setTime(e.target.value)} />
              </label>
            </div>
            <button
              type="button"
              disabled={!date || !time}
              className="btn-primary focus-ring w-full"
              onClick={() => setStep("contact")}
            >
              {copy.next}
            </button>
          </div>
        )}

        {step === "contact" && selected && (
          <div className="space-y-5">
            <p className="text-sm text-muted-foreground">
              {date} · {time}
            </p>
            <label className="block text-sm font-medium">
              {copy.firstName}
              <input className="field-control focus-ring mt-1.5" value={givenName} onChange={(e) => setGivenName(e.target.value)} autoComplete="given-name" />
            </label>
            <label className="block text-sm font-medium">
              {copy.lastName}
              <input className="field-control focus-ring mt-1.5" value={familyName} onChange={(e) => setFamilyName(e.target.value)} autoComplete="family-name" />
            </label>
            <label className="block text-sm font-medium">
              {copy.phone}
              <input className="field-control focus-ring mt-1.5" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" />
            </label>
            {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
            <div className="flex gap-3">
              <button type="button" className="btn-ghost flex-1" onClick={() => setStep("datetime")}>
                {copy.back}
              </button>
              <button
                type="button"
                disabled={pending || !givenName || !familyName || !phone}
                className="btn-primary focus-ring flex-[2]"
                onClick={() => void submitReservation()}
              >
                {pending ? "…" : copy.bookConfirm}
              </button>
            </div>
          </div>
        )}

        {step === "done" && (
          <div className="py-4 text-center">
            <p className="text-xl font-semibold">{copy.thanks}</p>
            {reservationId && <p className="mt-2 text-xs text-muted-foreground">#{reservationId}</p>}
            <button type="button" className="btn-primary focus-ring mt-8 w-full" onClick={onClose}>
              {copy.doneDismiss}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}