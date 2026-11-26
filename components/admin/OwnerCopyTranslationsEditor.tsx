"use client";

import { useEffect, useMemo, useState } from "react";
import { APP_LOCALES, LOCALE_LABELS, type AppLocale } from "@/lib/i18n/locales";

export type CopyFieldConfig = {
  field: string;
  mapKey: string;
  label: string;
  multiline?: boolean;
};

export type LocaleCopyMaps = Record<string, Record<string, string>>;

type SiteCopyField = "tagline" | "heroKicker" | "heroHint" | "about";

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

const SITE_MAP_KEYS: Record<SiteCopyField, keyof OwnerCopyMaps> = {
  tagline: "taglineByLocale",
  heroKicker: "heroKickerByLocale",
  heroHint: "heroHintByLocale",
  about: "aboutByLocale",
};

export function CopyTranslationsEditor({
  sourceLocale,
  maps,
  fields,
  existingManuals,
  labels,
  pending,
  onSave,
}: {
  sourceLocale: string;
  maps: LocaleCopyMaps;
  fields: CopyFieldConfig[];
  existingManuals?: Record<string, string[]>;
  labels: { title: string; hint: string; save: string };
  pending?: boolean;
  onSave: (payload: {
    maps: LocaleCopyMaps;
    sourceLocale: string;
    manualLocalesByField: Record<string, string[]>;
  }) => Promise<void>;
}) {
  const otherLocales = useMemo(
    () => APP_LOCALES.filter((locale) => locale !== sourceLocale),
    [sourceLocale],
  );
  const [drafts, setDrafts] = useState<LocaleCopyMaps>(maps);
  const [manuals, setManuals] = useState<Record<string, string[]>>(existingManuals ?? {});
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) return;
    setDrafts(maps);
    setManuals(existingManuals ?? {});
  }, [maps, existingManuals, open]);

  function updateField(field: CopyFieldConfig, locale: AppLocale, value: string) {
    setDrafts((prev) => ({
      ...prev,
      [field.mapKey]: { ...(prev[field.mapKey] ?? {}), [locale]: value },
    }));
    setManuals((prev) => {
      const next = new Set(prev[field.field] ?? []);
      next.add(locale);
      return { ...prev, [field.field]: [...next] };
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
          void onSave({
            maps: drafts,
            sourceLocale,
            manualLocalesByField: manuals,
          });
        }}
      >
        {otherLocales.map((locale) => (
          <fieldset key={locale} className="space-y-2 rounded-lg border border-[var(--surface-border)] p-3">
            <legend className="px-1 text-xs font-semibold tracking-wide">{LOCALE_LABELS[locale]}</legend>
            {fields.map((field) => (
              <label key={field.field} className="block text-sm">
                {field.label}
                {field.multiline ? (
                  <textarea
                    className="mt-1 min-h-[4.5rem] w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
                    value={drafts[field.mapKey]?.[locale] ?? ""}
                    onChange={(e) => updateField(field, locale, e.target.value)}
                    suppressHydrationWarning
                  />
                ) : (
                  <input
                    className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
                    value={drafts[field.mapKey]?.[locale] ?? ""}
                    onChange={(e) => updateField(field, locale, e.target.value)}
                    suppressHydrationWarning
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
  const fields: CopyFieldConfig[] = [
    { field: "tagline", mapKey: SITE_MAP_KEYS.tagline, label: labels.tagline },
    { field: "heroKicker", mapKey: SITE_MAP_KEYS.heroKicker, label: labels.heroKicker },
    { field: "heroHint", mapKey: SITE_MAP_KEYS.heroHint, label: labels.heroHint },
    { field: "about", mapKey: SITE_MAP_KEYS.about, label: labels.about, multiline: true },
  ];
  return (
    <CopyTranslationsEditor
      sourceLocale={sourceLocale}
      maps={maps}
      fields={fields}
      existingManuals={existingManuals}
      labels={{ title: labels.title, hint: labels.hint, save: labels.save }}
      pending={pending}
      onSave={async ({ maps: next, sourceLocale: src, manualLocalesByField }) => {
        await onSave({
          taglineByLocale: next.taglineByLocale ?? {},
          heroKickerByLocale: next.heroKickerByLocale ?? {},
          heroHintByLocale: next.heroHintByLocale ?? {},
          aboutByLocale: next.aboutByLocale ?? {},
          sourceLocale: src,
          manualLocalesByField,
        });
      }}
    />
  );
}
