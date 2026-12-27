"use client";

import { Type } from "lucide-react";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { aboutToDisplayHtml } from "@/lib/bookslot/richText";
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
    <div className="space-y-3">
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
      <div className="block text-sm font-medium">
        {copy.about}
        <RichTextEditor value={about} onChange={onAbout} hint={copy.aboutHint} ariaLabel={copy.about} />
      </div>
      <details className="glass-panel overflow-hidden rounded-2xl p-4 md:p-5">
        <summary className="section-label cursor-pointer !m-0">{copy.aboutExampleLabel}</summary>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{copy.aboutGuide}</p>
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            className="text-xs font-semibold text-[var(--accent)] underline-offset-2 hover:underline"
            onClick={() => onAbout(copy.aboutExampleHtml)}
          >
            {copy.aboutExampleInsert}
          </button>
        </div>
        <div
          className="about-example mt-3 text-[0.925rem] leading-relaxed text-[color-mix(in_srgb,var(--foreground)_88%,var(--muted-foreground))]"
          dangerouslySetInnerHTML={{ __html: aboutToDisplayHtml(copy.aboutExampleHtml) }}
        />
      </details>
    </div>
  );
}
