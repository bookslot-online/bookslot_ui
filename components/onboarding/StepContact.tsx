"use client";

import { Clock, MapPin } from "lucide-react";
import type { OnboardingCopy } from "@/lib/i18n/onboarding-strings";
import type { WeeklyHourBlock } from "@/lib/bookslot/types";

export function StepContact({
  copy,
  phone,
  city,
  instagram,
  hours,
  onPhone,
  onCity,
  onInstagram,
  onHours,
}: {
  copy: OnboardingCopy;
  phone: string;
  city: string;
  instagram: string;
  hours: WeeklyHourBlock[];
  onPhone: (value: string) => void;
  onCity: (value: string) => void;
  onInstagram: (value: string) => void;
  onHours: (next: WeeklyHourBlock[]) => void;
}) {
  function updateDay(index: number, patch: Partial<WeeklyHourBlock>) {
    onHours(hours.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <MapPin className="size-5 text-[var(--accent)]" aria-hidden />
        <h2 className="text-xl font-semibold">{copy.contactTitle}</h2>
      </div>
      <label className="block text-sm font-medium">
        {copy.phone}
        <input
          className="field-control focus-ring mt-2"
          value={phone}
          onChange={(ev) => onPhone(ev.target.value)}
          inputMode="tel"
        />
      </label>
      <label className="block text-sm font-medium">
        {copy.city}
        <input className="field-control focus-ring mt-2" value={city} onChange={(ev) => onCity(ev.target.value)} />
      </label>
      <label className="block text-sm font-medium">
        {copy.instagram}
        <input
          className="field-control focus-ring mt-2"
          value={instagram}
          onChange={(ev) => onInstagram(ev.target.value)}
        />
      </label>

      <div className="flex items-center gap-2 pt-2">
        <Clock className="size-5 text-[var(--accent)]" aria-hidden />
        <h3 className="text-base font-semibold">{copy.hoursTitle}</h3>
      </div>
      <ul className="space-y-3">
        {hours.map((row, index) => (
          <li key={row.dayOfWeek} className="rounded-2xl border border-[var(--surface-border)] p-3">
            <p className="text-sm font-medium">{copy.weekdays[index]}</p>
            <label className="mt-2 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(row.closed)}
                onChange={(ev) => updateDay(index, { closed: ev.target.checked })}
              />
              {copy.closedDay}
            </label>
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
