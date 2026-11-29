"use client";

import { Clock } from "lucide-react";
import type { OnboardingCopy } from "@/lib/i18n/onboarding-strings";
import type { WeeklyHourBlock } from "@/lib/bookslot/types";
import { CheckboxField } from "@/components/ui/Checkbox";

export function StepHours({
  copy,
  hours,
  onHours,
}: {
  copy: OnboardingCopy;
  hours: WeeklyHourBlock[];
  onHours: (next: WeeklyHourBlock[]) => void;
}) {
  function updateDay(index: number, patch: Partial<WeeklyHourBlock>) {
    onHours(hours.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <Clock className="size-5 text-[var(--accent)]" aria-hidden />
          <h2 className="text-xl font-semibold">{copy.hoursTitle}</h2>
        </div>
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted-foreground">{copy.hoursSubtitle}</p>
      </div>
      <ul className="space-y-3">
        {hours.map((row, index) => (
          <li key={row.dayOfWeek} className="rounded-2xl border border-[var(--surface-border)] p-3">
            <p className="text-sm font-medium">{copy.weekdays[index]}</p>
            <CheckboxField
              labelClassName="mt-2 flex cursor-pointer items-center gap-2 text-sm"
              checked={Boolean(row.closed)}
              onChange={(ev) => updateDay(index, { closed: ev.target.checked })}
              label={copy.closedDay}
            />
            {row.closed ? null : (
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-medium">
                  {copy.opensAt}
                  <input
                    type="time"
                    className="field-control focus-ring mt-1"
                    value={row.opensAt ?? ""}
                    onChange={(ev) => updateDay(index, { opensAt: ev.target.value })}
                  />
                </label>
                <label className="block text-xs font-medium">
                  {copy.closesAt}
                  <input
                    type="time"
                    className="field-control focus-ring mt-1"
                    value={row.closesAt ?? ""}
                    onChange={(ev) => updateDay(index, { closesAt: ev.target.value })}
                  />
                </label>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
