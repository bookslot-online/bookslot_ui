"use client";

import { useEffect, useMemo, useState } from "react";
import { APP_LOCALES, LOCALE_LABELS, type AppLocale } from "@/lib/i18n/locales";

const FIELDS = ["tagline", "heroKicker", "heroHint", "about"] as const;
type CopyField = (typeof FIELDS)[number];

export type OwnerCopyMaps = {
  taglineByLocale: Record<string, string>;
  heroKickerByLocale: Record<string, string>;
  heroHintByLocale: Record<string, string>;
  aboutByLocale: Record<string, string>;
};

export type OwnerCopySavePayload = OwnerCopyMaps & {
  sourceLocale: string;
  manualLocalesByField: Record<string, string[]>;
};

function mapFor(field: CopyField, maps: OwnerCopyMaps): Record<string, string> {
  if (field === "tagline") return maps.taglineByLocale;
  if (field === "heroKicker") return maps.heroKickerByLocale;
  if (field === "heroHint") return maps.heroHintByLocale;
  return maps.aboutByLocale;
}

export function OwnerCopyTranslationsEditor({
  sourceLocale,
  maps,
  existingManuals,
  labels,
  pending,
  onSave,
}: {
  sourceLocale: string;
  maps: OwnerCopyMaps;
  existingManuals?: Record<string, string[]>;
  labels: {
    title: string;
    hint: string;
    save: string;
    tagline: string;
    heroKicker: string;
    heroHint: string;
    about: string;
  };
  pending?: boolean;
  onSave: (payload: OwnerCopySavePayload) => Promise<void>;
}) {
  const otherLocales = useMemo(
    () => APP_LOCALES.filter((locale) => locale !== sourceLocale),
    [sourceLocale],
  );
  const [drafts, setDrafts] = useState<OwnerCopyMaps>(maps);
  const [manuals, setManuals] = useState<Record<string, string[]>>(existingManuals ?? {});
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) return;
    setDrafts(maps);
    setManuals(existingManuals ?? {});
  }, [maps, existingManuals, open]);

  function updateField(field: CopyField, locale: AppLocale, value: string) {
    setDrafts((prev) => {
      const current = { ...mapFor(field, prev), [locale]: value };
      if (field === "tagline") return { ...prev, taglineByLocale: current };
      if (field === "heroKicker") return { ...prev, heroKickerByLocale: current };
      if (field === "heroHint") return { ...prev, heroHintByLocale: current };
      return { ...prev, aboutByLocale: current };
    });
    setManuals((prev) => {
      const next = new Set(prev[field] ?? []);
      next.add(locale);
      return { ...prev, [field]: [...next] };
    });
  }

  function submitDrafts() {
    return onSave({
      ...drafts,
      sourceLocale,
      manualLocalesByField: manuals,
    });
  }

  return (
    <details
      className="rounded-xl border border-[var(--surface-border)] px-3 py-2"
      open={open}
      onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}
    >
      <summary className="cursor-pointer text-sm font-medium">{labels.title}</summary>
      <p className="mt-1 text-xs text-muted-foreground">{labels.hint}</p>
      <form
        className="mt-3 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          event.stopPropagation();
          void submitDrafts();
        }}
      >
        {otherLocales.map((locale) => (
          <fieldset key={locale} className="space-y-2 rounded-lg border border-[var(--surface-border)] p-3">
            <legend className="px-1 text-xs font-semibold tracking-wide">{LOCALE_LABELS[locale]}</legend>
            {(
              [
                ["tagline", labels.tagline],
                ["heroKicker", labels.heroKicker],
                ["heroHint", labels.heroHint],
                ["about", labels.about],
              ] as const
            ).map(([field, label]) => (
              <label key={field} className="block text-sm">
                {label}
                {field === "about" ? (
                  <textarea
                    className="mt-1 min-h-[4.5rem] w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
                    value={mapFor(field, drafts)[locale] ?? ""}
                    onChange={(e) => updateField(field, locale, e.target.value)}
                  />
                ) : (
                  <input
                    className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
                    value={mapFor(field, drafts)[locale] ?? ""}
                    onChange={(e) => updateField(field, locale, e.target.value)}
                  />
                )}
              </label>
            ))}
          </fieldset>
        ))}
        <button type="submit" className="btn-secondary disabled:opacity-50" disabled={pending}>
          {pending ? "…" : labels.save}
        </button>
      </form>
    </details>
  );
}
