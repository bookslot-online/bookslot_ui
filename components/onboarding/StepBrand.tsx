"use client";

import { Type } from "lucide-react";
import type { OnboardingCopy } from "@/lib/i18n/onboarding-strings";

export function StepBrand({
  copy,
  displayName,
  tagline,
  about,
  onDisplayName,
  onTagline,
  onAbout,
}: {
  copy: OnboardingCopy;
  displayName: string;
  tagline: string;
  about: string;
  onDisplayName: (value: string) => void;
  onTagline: (value: string) => void;
  onAbout: (value: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Type className="size-5 text-[var(--accent)]" aria-hidden />
        <h2 className="text-xl font-semibold">{copy.brandTitle}</h2>
      </div>
      <label className="block text-sm font-medium">
        {copy.displayName}
        <input
          className="field-control focus-ring mt-2"
          value={displayName}
          onChange={(ev) => onDisplayName(ev.target.value)}
        />
      </label>
      <label className="block text-sm font-medium">
        {copy.tagline}
        <input
          className="field-control focus-ring mt-2"
          value={tagline}
          onChange={(ev) => onTagline(ev.target.value)}
        />
      </label>
      <label className="block text-sm font-medium">
        {copy.about}
        <textarea
          className="field-control focus-ring mt-2 min-h-32"
          value={about}
          onChange={(ev) => onAbout(ev.target.value)}
          rows={5}
        />
      </label>
    </div>
  );
}
