"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronRight, X } from "lucide-react";
import { ServiceCatalogFilter } from "@/components/salon/ServiceCatalogFilter";
import type { TreatmentPublicDto } from "@/lib/bookslot/types";
import { fetchPublicAvailability, type PublicSlot } from "@/lib/bookslot/availabilityApi";
import { shouldPauseAvailabilityPoll } from "@/lib/bookslot/availabilityPoll";
import { ApiRequestError } from "@/lib/api";
import { afterAvailabilityRefresh, slotStillOpen } from "@/lib/bookslot/slotStillOpen";
import { formatDurationForLocale } from "@/lib/bookslot/formatDuration";
import { resolveDisplayCurrency } from "@/lib/bookslot/currency";
import { formatMinorUnits, pickLocalized } from "@/lib/bookslot/localized";
import { catalogDurationLabel, catalogPriceLabel } from "@/lib/bookslot/treatmentDisplay";
import {
  findOption,
  hourlyDurationOptions,
  hourlyMinMax,
  isHourlyPricing,
  isOptionPricing,
  quoteTreatmentMinorUnits,
  resolveTreatmentPricing,
  type TreatmentPriceOption,
  type TreatmentPricing,
} from "@/lib/bookslot/treatmentPricing";
import { afterDurationPick } from "@/lib/bookslot/hourlyBookingFlow";
import { afterOptionPick, shouldFetchChosenDurationAvailability } from "@/lib/bookslot/optionBookingFlow";
import { durationListOverflows } from "@/lib/bookslot/durationListOverflow";
import {
  groupedTreatments,
  matchesServiceQuery,
  shouldUseServiceCatalog,
  treatmentCategory,
  uniqueCategories,
} from "@/lib/bookslot/serviceCatalog";
import type { ServiceCatalogLayoutOptions } from "@/lib/bookslot/serviceCatalogLayout";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { isValidPhoneNumber, normalizePhoneInput } from "@/lib/phone/phoneVerificationApi";
import { ConsentCheckbox } from "@/components/legal/ConsentCheckbox";
import { requestReservation } from "@/lib/bookslot/reservationsApi";
import { mapReservationFailure } from "@/lib/bookslot/mapReservationError";
import { authLockMessage } from "@/lib/auth/authHttpError";
import { useSubmitLock } from "@/lib/auth/useSubmitLock";
import { bookslotTranslations } from "@/lib/i18n/bookslotTranslations";
import { maxBookingDateLocal, minBookingDateLocal } from "@/lib/bookslot/minBookingDate";
import { intlLocale } from "@/lib/i18n/bookslotTranslations";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import type { AppLocale } from "@/lib/i18n/locales";
import { BookingCalendar } from "./BookingCalendar";
import { BookingDateCard } from "./BookingDateCard";
import { BookingTimeStep } from "./BookingTimeStep";
import { parseLocalDayKey } from "@/lib/bookslot/monthGrid";
import { isBookingContactReady } from "@/lib/bookslot/bookingContactReady";
import { optionalInstagramHandle } from "@/lib/bookslot/socialLinks";
import {
  payloadAnswers,
  requiredQuestionsMissing,
  sortQuestionsForGuest,
} from "@/lib/bookslot/bookingAnswers";
import { scrollBookingFieldIntoView } from "./useBookingDialogViewport";

type Step = "service" | "option" | "duration" | "date" | "time" | "questions" | "contact" | "done";

const SLOT_REFRESH_MS = 12_000;

function visitQuoteLine(
  pricing: TreatmentPricing,
  currency: string,
  intl: string,
  locale: AppLocale,
  perHourSuffix: string,
  bookedMinutes: number | null,
  option?: TreatmentPriceOption,
) {
  if (option) {
    return `${pickLocalized(option.labelByLocale, locale)} · ${formatMinorUnits(option.priceMinorUnits, currency, intl)} · ${formatDurationForLocale(option.durationMinutes, locale)}`;
  }
  if (isHourlyPricing(pricing) && bookedMinutes != null) {
    return `${formatMinorUnits(quoteTreatmentMinorUnits(pricing, bookedMinutes), currency, intl)} · ${formatDurationForLocale(bookedMinutes, locale)}`;
  }
  return `${catalogPriceLabel(pricing, currency, intl, perHourSuffix)} · ${catalogDurationLabel(pricing, locale)}`;
}

function formatBookingWhen(dayKey: string, time: string | undefined, locale: string) {
  const date = parseLocalDayKey(dayKey);
  const dateLine = date.toLocaleDateString(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return time ? `${dateLine} · ${time}` : dateLine;
}

export function BookingSheet({
  treatments,
  workspaceId,
  locale,
  copy,
  initialTreatmentId,
  bookingLeadDays = 14,
  defaultCurrency,
  serviceCatalogLayout,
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
  serviceCatalogLayout?: ServiceCatalogLayoutOptions;
  onClose: () => void;
  submitEnabled?: boolean;
  confirmBlockedHint?: string;
}) {
  const initialTreatment = treatments.find((t) => t.id === initialTreatmentId);
  const initialPricing = initialTreatment ? resolveTreatmentPricing(initialTreatment) : null;
  const initialHourly = initialPricing ? isHourlyPricing(initialPricing) : false;
  const initialOptions = initialPricing ? isOptionPricing(initialPricing) : false;
  const [step, setStep] = useState<Step>(() => {
    if (!initialTreatmentId) return "service";
    if (initialHourly) return "duration";
    if (initialOptions) return "option";
    return "date";
  });
  const [treatmentId, setTreatmentId] = useState<string | null>(initialTreatmentId);
  const [durationMinutes, setDurationMinutes] = useState<number | null>(null);
  const [optionId, setOptionId] = useState<string | null>(null);
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState<PublicSlot | null>(null);
  const [slotsByDate, setSlotsByDate] = useState<Record<string, PublicSlot[]>>({});
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [givenName, setGivenName] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [phone, setPhone] = useState("");
  const [instagram, setInstagram] = useState("");
  const [guestConsent, setGuestConsent] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [slotChecking, setSlotChecking] = useState(false);
  const slotCheckingRef = useRef(false);
  const datePickPendingRef = useRef(false);
  const durationListRef = useRef<HTMLUListElement>(null);
  const [durationListCanScroll, setDurationListCanScroll] = useState(false);
  const [durationPeek, setDurationPeek] = useState(false);
  const durationPeekPlayedRef = useRef(false);
  const pollPausedUntilRef = useRef(0);
  const [reservationId, setReservationId] = useState<string | null>(null);
  const [bookedWhen, setBookedWhen] = useState<{ dayKey: string; localTime: string } | null>(null);
  const [serviceQuery, setServiceQuery] = useState("");
  const [serviceGroup, setServiceGroup] = useState("all");
  const { locale: visitorLocale } = useAppLocale();
  const lock = useSubmitLock({
    template: copy.errRateLimited,
    waitButton: bookslotTranslations(locale).auth.waitButton,
  });

  const intl = intlLocale(locale);
  const selected = treatments.find((t) => t.id === treatmentId);
  const bookingQuestions = selected?.bookingQuestions ?? [];
  const hasQuestions = bookingQuestions.length > 0;
  const guestQuestions = sortQuestionsForGuest(bookingQuestions);
  const requiredGuestQuestions = guestQuestions.filter((q) => q.required);
  const optionalGuestQuestions = guestQuestions.filter((q) => !q.required);
  const selectedPricing = selected ? resolveTreatmentPricing(selected) : null;
  const selectedHourly = selectedPricing ? isHourlyPricing(selectedPricing) : false;
  const selectedOptions = selectedPricing ? isOptionPricing(selectedPricing) : false;
  const selectedOption = selectedPricing ? findOption(selectedPricing, optionId) : undefined;
  const needsChosenDuration = selectedHourly || selectedOptions;

  useEffect(() => {
    if (step !== "duration") {
      durationPeekPlayedRef.current = false;
      setDurationPeek(false);
      setDurationListCanScroll(false);
      return;
    }
    const el = durationListRef.current;
    if (!el) return;
    const measure = () => {
      const overflows = durationListOverflows(el.scrollHeight, el.clientHeight);
      setDurationListCanScroll(overflows);
      if (overflows && !durationPeekPlayedRef.current) {
        durationPeekPlayedRef.current = true;
        setDurationPeek(true);
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [step, selectedPricing]);
  const catalog = shouldUseServiceCatalog(treatments, serviceCatalogLayout, visitorLocale);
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
      if (stepRef.current === "done") return;
      const currentSlot = slotRef.current;
      const outcome = afterAvailabilityRefresh({
        slotsByDate: next,
        date: dateRef.current,
        startsAt: currentSlot?.startsAt,
        step: stepRef.current,
      });
      if (!outcome.slotGone) return;
      setSlot(null);
      if (outcome.bounceToTime) {
        setError(copy.errSlotConflict);
        setStep("time");
      }
    },
    [copy.errSlotConflict],
  );

  const refreshSlots = useCallback(
    async (opts?: { silent?: boolean }) => {
      if (!treatmentId) return null;
      if (!shouldFetchChosenDurationAvailability(needsChosenDuration, durationMinutes)) {
        if (!opts?.silent) setSlotsLoading(false);
        return null;
      }
      if (!opts?.silent) setSlotsLoading(true);
      try {
        const data = await fetchPublicAvailability({
          workspaceId,
          treatmentId,
          from: minDate,
          to: maxDate,
          ...(needsChosenDuration && durationMinutes != null ? { durationMinutes } : {}),
        });
        const next = data.slotsByDate ?? {};
        applySlots(next);
        return next;
      } catch (err: unknown) {
        if (shouldPauseAvailabilityPoll(err)) {
          const seconds = err instanceof ApiRequestError ? (err.retryAfterSeconds ?? 1) : 1;
          pollPausedUntilRef.current = Date.now() + seconds * 1000;
          if (!opts?.silent) {
            const lockMsg = lock.applyLockFromUnknown(err);
            setError(lockMsg ?? (err instanceof Error ? err.message : "availability_failed"));
          }
          return null;
        }
        if (!opts?.silent) setError(err instanceof Error ? err.message : "availability_failed");
        return null;
      } finally {
        if (!opts?.silent) setSlotsLoading(false);
      }
    },
    [applySlots, durationMinutes, lock.applyLockFromUnknown, maxDate, minDate, needsChosenDuration, treatmentId, workspaceId],
  );

  useEffect(() => {
    if (!treatmentId) return;
    let cancelled = false;
    void refreshSlots({ silent: false });
    const tick = () => {
      if (cancelled || stepRef.current === "done") return;
      if (document.visibilityState !== "visible") return;
      if (Date.now() < pollPausedUntilRef.current) return;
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
  }, [durationMinutes, refreshSlots, treatmentId]);

  const advanceAfterTime = useCallback(
    async (nextSlot: PublicSlot, dayKey: string) => {
      if (slotCheckingRef.current) return;
      slotCheckingRef.current = true;
      setSlotChecking(true);
      setSlot(nextSlot);
      setError(null);
      try {
        const next = await refreshSlots({ silent: true });
        if (next && !slotStillOpen(next, dayKey, nextSlot.startsAt)) {
          setError(copy.errSlotConflict);
          setSlot(null);
          return;
        }
        setStep(hasQuestions ? "questions" : "contact");
      } finally {
        slotCheckingRef.current = false;
        setSlotChecking(false);
      }
    },
    [copy.errSlotConflict, hasQuestions, refreshSlots],
  );

  async function submitReservation() {
    if (!submitEnabled || lock.locked || !selected || !treatmentId || !slot) return;
    if (!isValidPhoneNumber(phone)) {
      setError(copy.phoneInvalid);
      return;
    }
    if (!guestConsent) return;
    setError(null);
    setPending(true);
    try {
      const next = await refreshSlots({ silent: true });
      if (next && !slotStillOpen(next, date, slot.startsAt)) {
        setError(copy.errSlotConflict);
        setSlot(null);
        setStep("time");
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
        guestInstagramHandle: optionalInstagramHandle(instagram),
        visitorLocale: locale,
        guestConsentAt: new Date().toISOString(),
        bookingAnswers: payloadAnswers(bookingQuestions, answers),
        ...(selectedHourly && durationMinutes != null ? { durationMinutes } : {}),
        ...(selectedOptions && optionId ? { optionId } : {}),
      });
      setReservationId(res.id);
      setBookedWhen({ dayKey: date, localTime: slot.localTime });
      setStep("done");
    } catch (e) {
      const lockMsg = lock.applyLockFromUnknown(e);
      const raw = e instanceof Error ? e.message : "booking_failed";
      setError(lockMsg ?? mapReservationFailure(e, copy));
      if (raw.includes("slot_conflict")) {
        setSlot(null);
        setStep("time");
        void refreshSlots({ silent: true });
      }
    } finally {
      setPending(false);
    }
  }

  const phoneValid = isValidPhoneNumber(phone);

  const steps: { id: Step; label: string }[] = [
    { id: "service", label: copy.stepPickService },
    ...(selectedHourly ? [{ id: "duration" as const, label: copy.stepPickDuration }] : []),
    ...(selectedOptions
      ? [{ id: "option" as const, label: pickLocalized(selectedPricing?.promptByLocale, visitorLocale) || copy.stepPickOption }]
      : []),
    { id: "date", label: copy.stepPickDate },
    { id: "time", label: copy.stepPickTime },
    ...(hasQuestions ? [{ id: "questions" as const, label: copy.stepBookingQuestions }] : []),
    { id: "contact", label: copy.stepYourDetails },
  ];

  const stepIndex = step === "done" ? steps.length : steps.findIndex((s) => s.id === step);
  const pinServiceFilter = step === "service" && catalog;
  const selectedServiceTitle = selected ? pickLocalized(selected.titlesByLocale, visitorLocale) : "";
  const currentStepLabel =
    step === "done" && selectedServiceTitle
      ? selectedServiceTitle
      : step === "done"
        ? copy.thanks
        : (steps[stepIndex]?.label ?? "");

  const pickService = (id: string) => {
    const treatment = treatments.find((item) => item.id === id);
    const pricing = treatment ? resolveTreatmentPricing(treatment) : null;
    const hourly = pricing ? isHourlyPricing(pricing) : false;
    const options = pricing ? isOptionPricing(pricing) : false;
    setTreatmentId(id);
    setDurationMinutes(null);
    setOptionId(null);
    setDate("");
    setSlot(null);
    setAnswers({});
    setError(null);
    setStep(hourly ? "duration" : options ? "option" : "date");
  };

  const pickOption = (option: TreatmentPriceOption) => {
    const previous = selectedPricing ? findOption(selectedPricing, optionId) ?? null : null;
    const result = afterOptionPick(option, previous);
    if (result.clearSlots) {
      setDate("");
      setSlot(null);
      setSlotsByDate({});
    }
    setOptionId(result.optionId);
    setDurationMinutes(result.durationMinutes);
    setError(null);
    setStep(result.nextStep);
  };

  const pickDuration = (minutes: number) => {
    const result = afterDurationPick(minutes, durationMinutes);
    if (result.clearSlots) {
      setDate("");
      setSlot(null);
      setSlotsByDate({});
      setSlotsLoading(true);
    }
    setDurationMinutes(result.durationMinutes);
    setError(null);
    setStep(result.nextStep);
  };

  const goToTimeStep = (dayKey?: string) => {
    const nextDate = dayKey ?? date;
    if (!nextDate) return;
    setDate(nextDate);
    setSlot(null);
    setError(null);
    setStep("time");
  };

  const pickDate = (dayKey: string) => {
    setDate(dayKey);
    setSlot(null);
    if (error === copy.errSlotConflict) setError(null);
    if (slotsLoading) {
      datePickPendingRef.current = true;
      return;
    }
    if (bookableDates.has(dayKey)) {
      datePickPendingRef.current = false;
      goToTimeStep(dayKey);
    } else {
      datePickPendingRef.current = false;
    }
  };

  useEffect(() => {
    if (step !== "date" || slotsLoading || !date || !datePickPendingRef.current) return;
    if (!bookableDates.has(date)) return;
    datePickPendingRef.current = false;
    goToTimeStep(date);
  }, [step, slotsLoading, date, bookableDates]);

  const servicePicker =
    step === "service" ? (
      <div className="space-y-4">
        {catalog && visibleTreatments.length === 0 ? (
          <p className="text-sm text-muted-foreground">{copy.servicesNoMatch}</p>
        ) : (
          <div className="space-y-4">
            {(catalog ? serviceSections : [{ key: "all", label: "", items: treatments }]).map((section) => (
              <div key={section.key}>
                {catalog && serviceSections.length > 1 ? (
                  <h3 className="salon-service-group">{section.label}</h3>
                ) : null}
                <ul className="space-y-2">
                  {section.items.map((t) => {
                    const pricing = resolveTreatmentPricing(t);
                    return (
                    <li key={t.id}>
                      <button
                        type="button"
                        className="salon-service-pick booking-service-pick focus-ring w-full"
                        onClick={() => pickService(t.id)}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold leading-snug">
                            {pickLocalized(t.titlesByLocale, visitorLocale)}
                          </span>
                          <span className="mt-1 block text-sm text-muted-foreground">
                            {catalogPriceLabel(
                              pricing,
                              resolveDisplayCurrency(defaultCurrency, t.currency),
                              intlLocale(locale),
                              copy.perHourSuffix,
                            )}{" "}
                            · {catalogDurationLabel(pricing, locale)}
                          </span>
                        </span>
                        <span className="booking-service-pick-chevron" aria-hidden>
                          <ChevronRight className="size-4" strokeWidth={2.25} />
                        </span>
                      </button>
                    </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    ) : null;

  const optionStep =
    step === "option" && selected && selectedPricing ? (
      <div className="booking-duration-step">
        <button
          type="button"
          className="booking-step-back focus-ring"
          onClick={() => {
            setStep("service");
            setDate("");
            setSlot(null);
          }}
        >
          ← {copy.changeService}
        </button>
        <p className="text-sm font-semibold">
          {pickLocalized(selectedPricing.promptByLocale, visitorLocale) || copy.stepPickOption}
        </p>
        <ul className="booking-duration-list">
          {(selectedPricing.options ?? []).map((option) => {
            const currency = resolveDisplayCurrency(defaultCurrency, selected.currency);
            const selectedPick = optionId === option.id;
            return (
              <li key={option.id}>
                <button
                  type="button"
                  className={`salon-service-pick booking-service-pick booking-duration-pick focus-ring w-full${
                    selectedPick ? " is-selected" : ""
                  }`}
                  aria-pressed={selectedPick}
                  onClick={() => pickOption(option)}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-snug">
                      {pickLocalized(option.labelByLocale, visitorLocale)}
                    </span>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      {formatMinorUnits(option.priceMinorUnits, currency, intl)} ·{" "}
                      {formatDurationForLocale(option.durationMinutes, locale)}
                    </span>
                  </span>
                  <span className="booking-service-pick-chevron" aria-hidden>
                    <ChevronRight className="size-4" strokeWidth={2.25} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    ) : null;

  const durationStep =
    step === "duration" && selected && selectedPricing ? (
      <div className="booking-duration-step">
        <button
          type="button"
          className="booking-step-back focus-ring"
          onClick={() => {
            setStep("service");
            setDate("");
            setSlot(null);
          }}
        >
          ← {copy.changeService}
        </button>
        <p className="text-sm font-semibold">{copy.durationHoursNeeded}</p>
        <div className="booking-duration-list-wrap">
          <ul
            ref={durationListRef}
            className={`booking-duration-list${durationPeek ? " is-peeking" : ""}`}
            tabIndex={durationListCanScroll ? 0 : undefined}
            onScroll={() => setDurationPeek(false)}
            onAnimationEnd={() => setDurationPeek(false)}
          >
            {hourlyDurationOptions(hourlyMinMax(selectedPricing).min, hourlyMinMax(selectedPricing).max).map((minutes) => {
              const currency = resolveDisplayCurrency(defaultCurrency, selected.currency);
              const quote = formatMinorUnits(quoteTreatmentMinorUnits(selectedPricing, minutes), currency, intl);
              const selectedOption = durationMinutes === minutes;
              return (
                <li key={minutes}>
                  <button
                    type="button"
                    className={`salon-service-pick booking-service-pick booking-duration-pick focus-ring w-full${
                      selectedOption ? " is-selected" : ""
                    }`}
                    aria-pressed={selectedOption}
                    onClick={() => pickDuration(minutes)}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-snug">
                        {formatDurationForLocale(minutes, locale)}
                      </span>
                      <span className="mt-1 block text-sm text-muted-foreground">{quote}</span>
                    </span>
                    <span className="booking-service-pick-chevron" aria-hidden>
                      <ChevronRight className="size-4" strokeWidth={2.25} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {durationListCanScroll ? <div className="booking-duration-list-fade" aria-hidden /> : null}
        </div>
      </div>
    ) : null;

  const dateStep =
    step === "date" && selected ? (
      <div className="booking-step-date space-y-4">
        <button type="button" className="booking-step-back focus-ring" onClick={() => {
            setStep(selectedHourly ? "duration" : selectedOptions ? "option" : "service");
            setDate("");
            setSlot(null);
          }}>
          ← {selectedHourly ? copy.changeDuration : selectedOptions ? copy.changeOption : copy.changeService}
        </button>

        <div className="space-y-3">
          <div className="flex items-end justify-between gap-3">
            <p id="booking-date-label" className="text-sm font-semibold">
              {copy.date}
            </p>
            {date ? (
              <p className="text-right text-xs text-muted-foreground first-letter:uppercase">
                {parseLocalDayKey(date).toLocaleDateString(intl, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </p>
            ) : null}
          </div>

          {slotsLoading && bookableDates.size === 0 ? (
            <p className="text-sm text-muted-foreground">{copy.loadingTimes}</p>
          ) : null}

          <BookingCalendar
            value={date}
            min={minDate}
            max={maxDate}
            locale={intl}
            labelledBy="booking-date-label"
            bookableDates={slotsLoading ? new Set() : bookableDates}
            onChange={pickDate}
          />

          {!slotsLoading && bookableDates.size === 0 ? (
            <p className="text-sm text-muted-foreground">
              {needsChosenDuration ? copy.noFreeSlotsForDuration : copy.noFreeSlots}
            </p>
          ) : null}
        </div>
      </div>
    ) : null;

  const timeStep =
    step === "time" && selected ? (
      <BookingTimeStep
        dayKey={date}
        locale={intl}
        copy={copy}
        slots={daySlots}
        slotsLoading={slotsLoading}
        slotChecking={slotChecking}
        selectedStartsAt={slot?.startsAt ?? null}
        conflictError={error === copy.errSlotConflict ? error : null}
        onChangeDate={() => {
          datePickPendingRef.current = false;
          setStep("date");
          setSlot(null);
          setError(null);
        }}
        onPickSlot={(item) => void advanceAfterTime(item, date)}
      />
    ) : null;

  const questionsStep =
    step === "questions" && selected ? (
      <div className="booking-step-questions">
        {date ? (
          <BookingDateCard
            dayKey={date}
            locale={intl}
            copy={copy}
            compact
            timeLine={slot?.localTime}
            onChangeDate={() => {
              datePickPendingRef.current = false;
              setStep("date");
              setSlot(null);
              setError(null);
            }}
          />
        ) : null}
        <div className="booking-questions-fields">
          {requiredGuestQuestions.length > 0 ? (
            <div className="booking-questions-group">
              <p className="booking-questions-heading">{copy.bookingQuestionsRequired}</p>
              {requiredGuestQuestions.map((q) => (
                <label key={q.id} className="booking-contact-field booking-question-field">
                  {pickLocalized(q.promptByLocale, visitorLocale)}
                  <textarea
                    className="field-control focus-ring"
                    value={answers[q.id] ?? ""}
                    maxLength={200}
                    rows={3}
                    required={q.required}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    onFocus={(e) => scrollBookingFieldIntoView(e.currentTarget)}
                  />
                </label>
              ))}
            </div>
          ) : null}
          {optionalGuestQuestions.length > 0 ? (
            <div className="booking-questions-group">
              <p className="booking-questions-heading">{copy.bookingQuestionsOptional}</p>
              {optionalGuestQuestions.map((q) => (
                <label key={q.id} className="booking-contact-field booking-question-field">
                  {pickLocalized(q.promptByLocale, visitorLocale)}
                  <textarea
                    className="field-control focus-ring"
                    value={answers[q.id] ?? ""}
                    maxLength={200}
                    rows={3}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    onFocus={(e) => scrollBookingFieldIntoView(e.currentTarget)}
                  />
                </label>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    ) : null;

  const contactStep =
    step === "contact" && selected ? (
      <div className="booking-step-contact">
        {date ? (
          <BookingDateCard
            dayKey={date}
            locale={intl}
            copy={copy}
            compact
            timeLine={slot?.localTime}
            onChangeDate={() => {
              datePickPendingRef.current = false;
              setStep("date");
              setSlot(null);
              setError(null);
            }}
          />
        ) : null}
        {selectedPricing ? (
          <p className="text-sm text-muted-foreground">
            {visitQuoteLine(
              selectedPricing,
              resolveDisplayCurrency(defaultCurrency, selected.currency),
              intl,
              locale,
              copy.perHourSuffix,
              durationMinutes,
              selectedOption,
            )}
          </p>
        ) : null}

        <div className="booking-contact-fields">
          <label className="booking-contact-field">
            {copy.firstName}
            <input
              className="field-control focus-ring"
              value={givenName}
              onChange={(e) => setGivenName(e.target.value)}
              onFocus={(e) => scrollBookingFieldIntoView(e.currentTarget)}
              autoComplete="given-name"
            />
          </label>
          <label className="booking-contact-field">
            {copy.lastName}
            <input
              className="field-control focus-ring"
              value={familyName}
              onChange={(e) => setFamilyName(e.target.value)}
              onFocus={(e) => scrollBookingFieldIntoView(e.currentTarget)}
              autoComplete="family-name"
            />
          </label>
          <label className="booking-contact-field booking-contact-field--phone">
            {copy.phone}
            <input
              className="field-control focus-ring"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (error === copy.phoneInvalid) setError(null);
              }}
              onFocus={(e) => scrollBookingFieldIntoView(e.currentTarget)}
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
          <label className="booking-contact-field booking-contact-field--instagram">
            {copy.instagramOptional}
            <input
              className="field-control focus-ring"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              onFocus={(e) => scrollBookingFieldIntoView(e.currentTarget)}
              type="text"
              inputMode="text"
              autoComplete="username"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder={copy.instagramPlaceholder}
              aria-describedby="booking-instagram-hint"
            />
          </label>
        </div>
        <p id="booking-instagram-hint" className="booking-contact-hint text-muted-foreground">
          {copy.instagramHint}
        </p>
        {phone.trim().length > 0 && !phoneValid ? (
          <p id="booking-phone-error" className="booking-contact-hint text-[var(--danger)]">
            {copy.phoneInvalid}
          </p>
        ) : null}
        <ConsentCheckbox
          id="booking-guest-consent"
          checked={guestConsent}
          onChange={setGuestConsent}
        >
          {copy.bookingConsent}
        </ConsentCheckbox>
        {error && error !== copy.phoneInvalid ? (
          <p className="booking-contact-hint text-[var(--danger)]">
            {lock.locked ? authLockMessage(copy.errRateLimited, lock.remainingSeconds) : error}
          </p>
        ) : null}
        {!submitEnabled && confirmBlockedHint ? (
          <p className="booking-contact-hint text-muted-foreground">{confirmBlockedHint}</p>
        ) : null}
      </div>
    ) : null;

  const doneStep =
    step === "done" ? (
      <div className="booking-step-done py-4 text-center">
        <p className="text-[1.35rem] font-semibold tracking-tight">{copy.thanks}</p>
        {bookedWhen ? (
          <p className="mt-2 text-sm font-medium first-letter:uppercase">
            {formatBookingWhen(bookedWhen.dayKey, bookedWhen.localTime, intl)}
          </p>
        ) : null}
        {selected && selectedPricing ? (
          <p className="mt-2 text-sm text-muted-foreground">
            {visitQuoteLine(
              selectedPricing,
              resolveDisplayCurrency(defaultCurrency, selected.currency),
              intl,
              locale,
              copy.perHourSuffix,
              durationMinutes,
              selectedOption,
            )}
          </p>
        ) : null}
        <p className="mx-auto mt-3 max-w-[34ch] text-sm leading-relaxed text-muted-foreground">
          {copy.bookingAppearsInCalendar}
        </p>
        {reservationId ? (
          <p className="mt-5 text-xs tracking-wide text-muted-foreground">
            {copy.bookingRefLabel}{" "}
            <span className="font-medium text-[var(--foreground)]">{reservationId.replace(/^rsv_/i, "")}</span>
          </p>
        ) : null}
      </div>
    ) : null;

  const showQuestionsFooter = step === "questions";
  const showContactFooter = step === "contact";
  const showDoneFooter = step === "done";

  const body = (
    <>
      {servicePicker}
      {optionStep}
      {durationStep}
      {dateStep}
      {timeStep}
      {questionsStep}
      {contactStep}
      {doneStep}
    </>
  );

  return (
    <div
      className={`booking-sheet glass-panel-strong mx-auto flex w-full min-h-0 max-w-[26.5rem] flex-col rounded-[1.5rem]${
        step === "contact" || step === "questions" ? " booking-sheet--contact" : ""
      }${step === "duration" ? " booking-sheet--duration" : ""}`}
      data-step={step}
      onClick={(e) => e.stopPropagation()}
      role="document"
    >
      <div className="booking-sheet-chrome">
        <header className="booking-sheet-header flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="booking-sheet-kicker">
              <span>{copy.booking}</span>
              {step !== "done" ? (
                <span className="booking-sheet-step-count">
                  {stepIndex + 1}
                  <span className="booking-sheet-step-count-sep">/</span>
                  {steps.length}
                </span>
              ) : null}
            </p>
            <p className="booking-sheet-title truncate">{currentStepLabel}</p>
            {selected && step !== "service" && step !== "done" ? (
              <p className="booking-sheet-subtitle truncate">
                {pickLocalized(selected.titlesByLocale, visitorLocale)}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            className="booking-sheet-close focus-ring"
            aria-label={copy.ariaClose}
            onClick={onClose}
          >
            <X size={18} strokeWidth={2.25} />
          </button>
        </header>

        {step !== "done" ? (
          <nav className="booking-sheet-progress" aria-label={copy.ariaProgress}>
            <ol className="booking-progress">
              {steps.map((s, i) => {
                const done = i < stepIndex;
                const current = s.id === step;
                const isLast = i === steps.length - 1;
                return (
                  <li
                    key={s.id}
                    className={`booking-progress-step ${done ? "is-done" : ""} ${current ? "is-current" : ""}`}
                    aria-current={current ? "step" : undefined}
                  >
                    <span className="booking-progress-dot" aria-hidden>
                      {done ? <Check className="size-3.5" strokeWidth={2.75} /> : i + 1}
                    </span>
                    <span className="sr-only">{s.label}</span>
                    {!isLast ? (
                      <span
                        className={`booking-progress-connector ${i < stepIndex ? "is-filled" : ""}`}
                        aria-hidden
                      />
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </nav>
        ) : null}
      </div>

      {pinServiceFilter ? (
        <div className="salon-service-toolbar-pin shrink-0 px-5 pt-4">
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
        <div className="salon-service-scroll relative min-h-0 flex-1 overflow-y-auto px-5 pb-4">
          <div className="salon-service-scroll-fade" aria-hidden />
          {servicePicker}
        </div>
      ) : (
        <div className="booking-sheet-body px-5">{body}</div>
      )}

      {(showQuestionsFooter || showContactFooter || showDoneFooter) && (
        <footer className="booking-sheet-footer shrink-0">
          {showQuestionsFooter ? (
            <div className="flex gap-3">
              <button
                type="button"
                className="btn-ghost flex-1"
                onClick={() => {
                  setStep("time");
                  setError(null);
                }}
              >
                {copy.back}
              </button>
              <button
                type="button"
                disabled={requiredQuestionsMissing(bookingQuestions, answers)}
                className="btn-primary focus-ring flex-[2]"
                onClick={() => setStep("contact")}
              >
                {copy.next}
              </button>
            </div>
          ) : showContactFooter ? (
            <div className="flex gap-3">
              <button
                type="button"
                className="btn-ghost flex-1"
                onClick={() => {
                  setStep(hasQuestions ? "questions" : "time");
                  setError(null);
                }}
              >
                {copy.back}
              </button>
              <button
                type="button"
                disabled={
                  !submitEnabled ||
                  pending ||
                  lock.submitDisabled ||
                  !isBookingContactReady(givenName, phoneValid, guestConsent)
                }
                className="btn-primary focus-ring flex-[2]"
                onClick={() => void submitReservation()}
              >
                {pending ? "…" : lock.locked ? lock.waitLabel : copy.bookConfirm}
              </button>
            </div>
          ) : (
            <button type="button" className="btn-primary focus-ring w-full" onClick={onClose}>
              {copy.doneDismiss}
            </button>
          )}
        </footer>
      )}
    </div>
  );
}