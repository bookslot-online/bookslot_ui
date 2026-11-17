"use client";

import { Plus, Scissors, Trash2 } from "lucide-react";
import type { OnboardingCopy } from "@/lib/i18n/onboarding-strings";
import type { OnboardingTreatmentDraft } from "@/lib/bookslot/onboardingTreatments";

export function StepServices({
  copy,
  treatments,
  onChange,
}: {
  copy: OnboardingCopy;
  treatments: OnboardingTreatmentDraft[];
  onChange: (next: OnboardingTreatmentDraft[]) => void;
}) {
  function update(index: number, patch: Partial<OnboardingTreatmentDraft>) {
    onChange(treatments.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Scissors className="size-5 text-[var(--accent)]" aria-hidden />
        <h2 className="text-xl font-semibold">{copy.servicesTitle}</h2>
      </div>

      {treatments.length === 0 ? (
        <p className="text-sm leading-relaxed text-muted-foreground">{copy.servicesEmpty}</p>
      ) : (
        <ul className="space-y-4">
          {treatments.map((row, index) => (
            <li key={index} className="space-y-3 rounded-2xl border border-[var(--surface-border)] p-4">
              <label className="block text-sm font-medium">
                {copy.serviceTitle}
                <input
                  className="field-control focus-ring mt-2"
                  value={row.title}
                  onChange={(ev) => update(index, { title: ev.target.value })}
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm font-medium">
                  {copy.servicePrice}
                  <input
                    className="field-control focus-ring mt-2"
                    value={row.priceMajor}
                    onChange={(ev) => update(index, { priceMajor: ev.target.value })}
                    inputMode="decimal"
                  />
                </label>
                <label className="block text-sm font-medium">
                  {copy.serviceDuration}
                  <input
                    className="field-control focus-ring mt-2"
                    value={row.durationMinutes}
                    onChange={(ev) => update(index, { durationMinutes: ev.target.value })}
                    inputMode="numeric"
                  />
                </label>
              </div>
              <button
                type="button"
                className="focus-ring inline-flex items-center gap-1 text-sm text-[var(--danger)]"
                onClick={() => onChange(treatments.filter((_, i) => i !== index))}
              >
                <Trash2 className="size-4" aria-hidden />
                {copy.removeService}
              </button>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        className="btn-secondary focus-ring"
        onClick={() => onChange([...treatments, { title: "", priceMajor: "", durationMinutes: "45" }])}
      >
        <Plus className="size-4" aria-hidden />
        {copy.addService}
      </button>
    </div>
  );
}
