"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { ServiceCatalogFilter } from "@/components/salon/ServiceCatalogFilter";
import type { TreatmentPublicDto } from "@/lib/bookslot/types";
import { fetchPublicAvailability, type PublicSlot } from "@/lib/bookslot/availabilityApi";
import { afterAvailabilityRefresh, slotStillOpen } from "@/lib/bookslot/slotStillOpen";
import { formatDurationForLocale } from "@/lib/bookslot/formatDuration";
import { resolveDisplayCurrency } from "@/lib/bookslot/currency";
import { formatMinorUnits, pickLocalized } from "@/lib/bookslot/localized";
import {
  groupedTreatments,
  matchesServiceQuery,
  shouldUseServiceCatalog,
  treatmentCategory,
  uniqueCategories,
} from "@/lib/bookslot/serviceCatalog";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { isValidPhoneNumber, normalizePhoneInput } from "@/lib/phone/phoneVerificationApi";
import { requestReservation } from "@/lib/bookslot/reservationsApi";
import { mapReservationError } from "@/lib/bookslot/mapReservationError";
import { maxBookingDateLocal, minBookingDateLocal } from "@/lib/bookslot/minBookingDate";
import { intlLocale } from "@/lib/i18n/bookslotTranslations";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import type { AppLocale } from "@/lib/i18n/locales";
import { BookingCalendar } from "./BookingCalendar";
import { parseLocalDayKey } from "@/lib/bookslot/monthGrid";
import { isBookingContactReady } from "@/lib/bookslot/bookingContactReady";

type Step = "service" | "datetime" | "contact" | "done";

const SLOT_REFRESH_MS = 12_000;

export function BookingSheet({
  treatments,
  workspaceId,
  locale,
  copy,
  initialTreatmentId,
  bookingLeadDays = 14,
  defaultCurrency,
  onClose,
  submitEnabled = true,
  confirmBlockedHint,
}: {
  treatments: TreatmentPublicDto[];
  workspaceId: string;
  locale: AppLocale;
  copy: UiCopy;
  initialTreatmentId: string | null;
  bookingLeadDays?: number;
  defaultCurrency?: string;
  onClose: () => void;
  submitEnabled?: boolean;
  confirmBlockedHint?: string;
}) {
  const [step, setStep] = useState<Step>(() => (initialTreatmentId ? "datetime" : "service"));
  const [treatmentId, setTreatmentId] = useState<string | null>(initialTreatmentId);
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState<PublicSlot | null>(null);
  const [slotsByDate, setSlotsByDate] = useState<Record<string, PublicSlot[]>>({});
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [givenName, setGivenName] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [reservationId, setReservationId] = useState<string | null>(null);
  const [serviceQuery, setServiceQuery] = useState("");
  const [serviceGroup, setServiceGroup] = useState("all");
  const { locale: visitorLocale } = useAppLocale();

  const selected = treatments.find((t) => t.id === treatmentId);
  const catalog = shouldUseServiceCatalog(treatments);
  const categories = uniqueCategories(treatments, visitorLocale);
  const visibleTreatments = useMemo(() => {
    return treatments.filter((treatment) => {
      if (!matchesServiceQuery(treatment, serviceQuery, visitorLocale)) return false;
      if (serviceGroup === "all") return true;
      return treatmentCategory(treatment, visitorLocale).toLocaleLowerCase() === serviceGroup;
    });
  }, [treatments, serviceQuery, serviceGroup, visitorLocale]);
  const serviceSections = useMemo(
    () => groupedTreatments(visibleTreatments, copy.servicesUncategorized, visitorLocale),
    [visibleTreatments, copy.servicesUncategorized, visitorLocale],
  );
  const minDate = minBookingDateLocal();
  const maxDate = maxBookingDateLocal(bookingLeadDays);
  const daySlots = date ? (slotsByDate[date] ?? []) : [];
  const bookableDates = useMemo(() => {
    const days = new Set<string>();
    for (const [day, slots] of Object.entries(slotsByDate)) {
      if (slots.length) days.add(day);
    }
    return days;
  }, [slotsByDate]);

  const dateRef = useRef(date);
  const slotRef = useRef(slot);
  const stepRef = useRef(step);
  dateRef.current = date;
  slotRef.current = slot;
  stepRef.current = step;

  const applySlots = useCallback(
    (next: Record<string, PublicSlot[]>) => {
      setSlotsByDate(next);
      const currentSlot = slotRef.current;
      const outcome = afterAvailabilityRefresh({
        slotsByDate: next,
        date: dateRef.current,
        startsAt: currentSlot?.startsAt,
        step: stepRef.current,
      });
      if (!outcome.slotGone) return;
      setSlot(null);
      if (outcome.bounceToDatetime) {
        setError(copy.errSlotConflict);
        setStep("datetime");
      }
    },
    [copy.errSlotConflict],
  );

  const refreshSlots = useCallback(
    async (opts?: { silent?: boolean }) => {
      if (!treatmentId) return null;
      if (!opts?.silent) setSlotsLoading(true);
      try {
        const data = await fetchPublicAvailability({
          workspaceId,
          treatmentId,
          from: minDate,
          to: maxDate,
        });
        const next = data.slotsByDate ?? {};
        applySlots(next);
        return next;
      } catch (err: unknown) {
        if (!opts?.silent) setError(err instanceof Error ? err.message : "availability_failed");
        return null;
      } finally {
        if (!opts?.silent) setSlotsLoading(false);
      }
    },
    [applySlots, maxDate, minDate, treatmentId, workspaceId],
  );

  useEffect(() => {
    if (!treatmentId) return;
    let cancelled = false;
    void refreshSlots({ silent: false });
    const tick = () => {
      if (cancelled || stepRef.current === "done") return;
      if (document.visibilityState !== "visible") return;
      void refreshSlots({ silent: true });
    };
    const interval = window.setInterval(tick, SLOT_REFRESH_MS);
    window.addEventListener("focus", tick);
    document.addEventListener("visibilitychange", tick);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener("focus", tick);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [refreshSlots, treatmentId]);

  async function goToContact() {
    if (!slot) return;
    const next = await refreshSlots({ silent: true });
    if (next && !slotStillOpen(next, date, slot.startsAt)) {
      setError(copy.errSlotConflict);
      setSlot(null);
      return;
    }
    setError(null);
    setStep("contact");
  }

  async function submitReservation() {
    if (!submitEnabled || !selected || !treatmentId || !slot) return;
    if (!isValidPhoneNumber(phone)) {
      setError(copy.phoneInvalid);
      return;
    }
    setError(null);
    setPending(true);
    try {
      const next = await refreshSlots({ silent: true });
      if (next && !slotStillOpen(next, date, slot.startsAt)) {
        setError(copy.errSlotConflict);
        setSlot(null);
        setStep("datetime");
        return;
      }
      const startsAt = slot.startsAt;
      const res = await requestReservation({
        workspaceId,
        treatmentId,
        startsAt,
        guestGivenName: givenName,
        guestFamilyName: familyName,
        guestPhone: normalizePhoneInput(phone),
        visitorLocale: locale,
      });
      setReservationId(res.id);
      setStep("done");
    } catch (e) {
      const raw = e instanceof Error ? e.message : "booking_failed";
      const mapped = mapReservationError(raw, copy);
      setError(mapped);
      if (raw.includes("slot_conflict")) {
        setSlot(null);
        setStep("datetime");
        void refreshSlots({ silent: true });
      }
    } finally {
      setPending(false);
    }
  }

  const phoneValid = isValidPhoneNumber(phone);

  const steps: { id: Step; label: string }[] = [
    { id: "service", label: copy.stepPickService },
    { id: "datetime", label: copy.stepPickTime },
    { id: "contact", label: copy.stepYourDetails },
  ];

  const stepIndex = step === "done" ? 3 : steps.findIndex((s) => s.id === step);
  const pinServiceFilter = step === "service" && catalog;

  const servicePicker =
    step === "service" ? (
      <div className="space-y-4">
        {catalog && visibleTreatments.length === 0 ? (
          <p className="text-sm text-muted-foreground">{copy.servicesNoMatch}</p>
        ) : (
          <div className="space-y-5">
            {(catalog ? serviceSections : [{ key: "all", label: "", items: treatments }]).map((section) => (
              <div key={section.key}>
                {catalog && serviceSections.length > 1 ? (
                  <h3 className="salon-service-group">{section.label}</h3>
                ) : null}
                <ul className="space-y-2">
                  {section.items.map((t) => (
                    <li key={t.id}>
                      <button
                        type="button"
                        className="salon-service-pick focus-ring w-full rounded-2xl border border-[var(--surface-border)] bg-[var(--surface)] px-4 py-4 text-left text-[var(--foreground)]"
                        onClick={() => {
                          setTreatmentId(t.id);
                          setDate("");
                          setSlot(null);
                          setStep("datetime");
                        }}
                      >
                        <span className="font-semibold">{pickLocalized(t.titlesByLocale, visitorLocale)}</span>
                        <span className="mt-1 block text-sm text-muted-foreground">
                          {formatMinorUnits(t.priceMinorUnits, resolveDisplayCurrency(defaultCurrency, t.currency), intlLocale(locale))} ·{" "}
                          {formatDurationForLocale(t.durationMinutes, locale)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    ) : null;

  return (
    <div
      className="glass-panel-strong flex max-h-[92dvh] w-full flex-col md:max-h-[85vh] md:max-w-lg md:rounded-[1.35rem]"
      onClick={(e) => e.stopPropagation()}
      role="document"
    >
      <header className="flex shrink-0 items-center justify-between border-b border-[var(--surface-border)] px-5 py-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{copy.booking}</p>
          {selected && step !== "service" && (
            <p className="mt-0.5 text-sm font-medium">{pickLocalized(selected.titlesByLocale, visitorLocale)}</p>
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

      {pinServiceFilter ? (
        <div className="salon-service-toolbar-pin shrink-0 px-5 pt-6">
          <ServiceCatalogFilter
            query={serviceQuery}
            onQueryChange={setServiceQuery}
            group={serviceGroup}
            onGroupChange={setServiceGroup}
            categories={categories}
            copy={copy}
            compact
          />
        </div>
      ) : null}

      {pinServiceFilter ? (
        <div className="salon-service-scroll relative min-h-0 flex-1 overflow-y-auto px-5 pb-6">
          <div className="salon-service-scroll-fade" aria-hidden />
          {servicePicker}
        </div>
      ) : (
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6">
        {servicePicker}

        {step === "datetime" && selected && (
          <div className="space-y-5">
            <button type="button" className="text-sm font-medium text-[var(--accent)]" onClick={() => setStep("service")}>
              ← {copy.changeService}
            </button>
            <div className="space-y-4">
              <div>
                <p id="booking-date-label" className="text-sm font-medium">
                  {copy.date}
                </p>
                {date ? (
                  <p className="mt-1 text-sm text-muted-foreground first-letter:uppercase">
                    {parseLocalDayKey(date).toLocaleDateString(intlLocale(locale), {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                    })}
                  </p>
                ) : null}
                <div className="mt-2">
                  <BookingCalendar
                    value={date}
                    min={minDate}
                    max={maxDate}
                    locale={intlLocale(locale)}
                    labelledBy="booking-date-label"
                    bookableDates={slotsLoading ? undefined : bookableDates}
                    onChange={(next) => {
                      setDate(next);
                      setSlot(null);
                      if (error === copy.errSlotConflict) setError(null);
                    }}
                  />
                </div>
              </div>
              <div>
                <p className="text-sm font-medium">{copy.time}</p>
                {slotsLoading ? (
                  <p className="mt-2 text-sm text-muted-foreground">{copy.loadingTimes}</p>
                ) : !date ? (
                  <p className="mt-2 text-sm text-muted-foreground">{copy.stepPickTime}</p>
                ) : daySlots.length === 0 ? (
                  <p className="mt-2 text-sm text-muted-foreground">{copy.noFreeSlots}</p>
                ) : (
                  <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {daySlots.map((item) => {
                      const active = slot?.startsAt === item.startsAt;
                      return (
                        <button
                          key={item.startsAt}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            setSlot(item);
                            if (error === copy.errSlotConflict) setError(null);
                          }}
                          className={`focus-ring rounded-full px-3 py-2 text-sm font-semibold transition ${
                            active
                              ? "bg-[var(--accent)] text-[var(--accent-foreground)] shadow-[0_6px_16px_color-mix(in_srgb,var(--accent)_35%,transparent)]"
                              : "border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--surface)_80%,transparent)] hover:border-[var(--accent)]"
                          }`}
                        >
                          {item.localTime}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
            {error === copy.errSlotConflict ? (
              <p className="text-sm text-[var(--danger)]">{error}</p>
            ) : null}
            <button
              type="button"
              disabled={!date || !slot}
              className="btn-primary focus-ring w-full"
              onClick={() => void goToContact()}
            >
              {copy.next}
            </button>
          </div>
        )}

        {step === "contact" && selected && (
          <div className="space-y-5">
            <p className="text-sm text-muted-foreground first-letter:uppercase">
              {date
                ? `${parseLocalDayKey(date).toLocaleDateString(intlLocale(locale), {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  })} · ${slot?.localTime ?? ""}`
                : slot?.localTime}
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
              <input
                className="field-control focus-ring mt-1.5"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (error === copy.phoneInvalid) setError(null);
                }}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                placeholder="+420777123456"
                aria-invalid={phone.trim().length > 0 && !phoneValid}
                aria-describedby={phone.trim().length > 0 && !phoneValid ? "booking-phone-error" : undefined}
              />
            </label>
            {phone.trim().length > 0 && !phoneValid ? (
              <p id="booking-phone-error" className="text-sm text-[var(--danger)]">
                {copy.phoneInvalid}
              </p>
            ) : null}
            {error && error !== copy.phoneInvalid && <p className="text-sm text-[var(--danger)]">{error}</p>}
            {!submitEnabled && confirmBlockedHint ? (
              <p className="text-sm leading-relaxed text-muted-foreground">{confirmBlockedHint}</p>
            ) : null}
            <div className="flex gap-3">
              <button type="button" className="btn-ghost flex-1" onClick={() => setStep("datetime")}>
                {copy.back}
              </button>
              <button
                type="button"
                disabled={!submitEnabled || pending || !isBookingContactReady(givenName, phoneValid)}
                className="btn-primary focus-ring flex-[2]"
                onClick={() => void submitReservation()}
              >
                {pending ? "…" : copy.bookConfirm}
              </button>
            </div>
          </div>
        )}

        {step === "done" && (
          <div className="py-6 text-center">
            <p className="text-[1.35rem] font-semibold tracking-tight">{copy.thanks}</p>
            {date && slot ? (
              <p className="mt-2 text-sm font-medium first-letter:uppercase">
                {parseLocalDayKey(date).toLocaleDateString(intlLocale(locale), {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
                {" · "}
                {slot.localTime}
              </p>
            ) : null}
            <p className="mx-auto mt-3 max-w-[34ch] text-sm leading-relaxed text-muted-foreground">
              {copy.bookingAppearsInCalendar}
            </p>
            {reservationId ? (
              <p className="mt-5 text-xs tracking-wide text-muted-foreground">
                {copy.bookingRefLabel}{" "}
                <span className="font-medium text-[var(--foreground)]">
                  {reservationId.replace(/^rsv_/i, "")}
                </span>
              </p>
            ) : null}
            <button type="button" className="btn-primary focus-ring mt-8 w-full" onClick={onClose}>
              {copy.doneDismiss}
            </button>
          </div>
        )}
      </div>
      )}
    </div>
  );
}