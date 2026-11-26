"use client";

import { Plus, Scissors, Trash2 } from "lucide-react";
import { resolveDisplayCurrency } from "@/lib/bookslot/currency";
import { combineDuration, splitDuration } from "@/lib/bookslot/formatDuration";
import type { OnboardingCopy } from "@/lib/i18n/onboarding-strings";
import type { OnboardingTreatmentDraft } from "@/lib/bookslot/onboardingTreatments";

const EMPTY_SERVICE: OnboardingTreatmentDraft = { title: "", priceMajor: "", durationMinutes: "45" };

export function StepServices({
  copy,
  treatments,
  defaultCurrency,
  onChange,
}: {
  copy: OnboardingCopy;
  treatments: OnboardingTreatmentDraft[];
  defaultCurrency: string;
  onChange: (next: OnboardingTreatmentDraft[]) => void;
}) {
  const rows = treatments.length > 0 ? treatments : [EMPTY_SERVICE];

  function update(index: number, patch: Partial<OnboardingTreatmentDraft>) {
    const base = treatments.length > 0 ? treatments : [EMPTY_SERVICE];
    onChange(base.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  function setDuration(index: number, hours: number, minutes: number) {
    update(index, { durationMinutes: String(combineDuration(hours, minutes)) });
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <Scissors className="size-5 text-[var(--accent)]" aria-hidden />
          <h2 className="text-xl font-semibold">{copy.servicesTitle}</h2>
        </div>
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted-foreground">{copy.servicesSubtitle}</p>
      </div>

      <ul className="space-y-4">
        {rows.map((row, index) => {
          const split = splitDuration(Number.parseInt(String(row.durationMinutes), 10) || 0);
          return (
            <li key={index} className="space-y-3 rounded-2xl border border-[var(--surface-border)] p-4">
              <label className="block text-sm font-medium">
                {copy.serviceTitle}
                <input
                  className="field-control focus-ring mt-2"
                  value={row.title}
                  placeholder={copy.serviceTitlePlaceholder}
                  onChange={(ev) => update(index, { title: ev.target.value })}
                />
              </label>
              <label className="block text-sm font-medium">
                {copy.servicePrice}
                <input
                  className="field-control focus-ring mt-2"
                  value={row.priceMajor}
                  placeholder={copy.servicePricePlaceholder}
                  onChange={(ev) => update(index, { priceMajor: ev.target.value })}
                  inputMode="decimal"
                />
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  {copy.servicePriceHint} · {resolveDisplayCurrency(defaultCurrency, row.currency)}
                </span>
              </label>
              <fieldset>
                <legend className="text-sm font-medium">{copy.serviceDurationLabel}</legend>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <label className="block text-sm">
                    {copy.serviceHours}
                    <input
                      className="field-control focus-ring mt-2"
                      value={split.hours}
                      onChange={(ev) => setDuration(index, Number(ev.target.value), split.minutes)}
                      inputMode="numeric"
                      min={0}
                    />
                  </label>
                  <label className="block text-sm">
                    {copy.serviceMinutes}
                    <input
                      className="field-control focus-ring mt-2"
                      value={split.minutes}
                      onChange={(ev) => setDuration(index, split.hours, Number(ev.target.value))}
                      inputMode="numeric"
                      min={0}
                      max={59}
                    />
                  </label>
                </div>
              </fieldset>
              {rows.length > 1 ? (
                <button
                  type="button"
                  className="focus-ring inline-flex items-center gap-1 text-sm text-[var(--danger)]"
                  onClick={() => onChange(treatments.filter((_, i) => i !== index))}
                >
                  <Trash2 className="size-4" aria-hidden />
                  {copy.removeService}
                </button>
              ) : null}
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        className="btn-secondary focus-ring"
        onClick={() => onChange([...(treatments.length > 0 ? treatments : [EMPTY_SERVICE]), { ...EMPTY_SERVICE }])}
      >
        <Plus className="size-4" aria-hidden />
        {copy.addService}
      </button>
    </div>
  );
}
