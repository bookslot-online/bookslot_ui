"use client";

import { Languages, Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ApiRequestError } from "@/lib/api";
import { translateOwnerCopyLocale, type RetranslatePolicy } from "@/lib/bookslot/workspaceAdminApi";
import { APP_LOCALES, LOCALE_LABELS, type AppLocale } from "@/lib/i18n/locales";
import { TranslationPolicyDialog } from "@/components/admin/TranslationPolicyDialog";
import { useHydrated } from "@/lib/hydration/useHydrated";
import { ownerTranslationErrorCopy } from "@/lib/bookslot/ownerTranslationErrorCopy";
import { interpolateLocaleTranslateCopy } from "@/lib/bookslot/localeTranslateProgress";

export type CopyFieldConfig = {
  field: string;
  mapKey: string;
  label: string;
  multiline?: boolean;
  translateRole: string;
};

export type LocaleCopyMaps = Record<string, Record<string, string>>;

type SiteCopyField = "salonTitle" | "city" | "tagline" | "heroKicker" | "heroHint" | "about";

export type OwnerCopyMaps = {
  titlesByLocale: Record<string, string>;
  cityByLocale: Record<string, string>;
  taglineByLocale: Record<string, string>;
  heroKickerByLocale: Record<string, string>;
  heroHintByLocale: Record<string, string>;
  aboutByLocale: Record<string, string>;
};

export type OwnerCopySavePayload = OwnerCopyMaps & {
  sourceLocale: string;
  manualLocalesByField: Record<string, string[]>;
};

export function CopyTranslationsEditor({
  sourceLocale,
  maps,
  fields,
  existingManuals,
  sourceValuesByField,
  workspaceId,
  labels,
  pending,
  onDraftChange,
  onSave,
}: {
  sourceLocale: string;
  maps: LocaleCopyMaps;
  fields: CopyFieldConfig[];
  existingManuals?: Record<string, string[]>;
  sourceValuesByField?: Record<string, string>;
  workspaceId?: string;
  labels: {
    title: string;
    hint: string;
    save: string;
    translateLocale: string;
    translateLocaleEmpty: string;
    translateLocaleWorking: string;
    translateLocaleWaitHint: string;
    translateLocaleElapsed: string;
    translationInProgress: string;
    translationFailed: string;
    translationTimedOut: string;
    translationPolicyTitle: string;
    translationPolicyBody: string;
    translationPolicyReplaceAuto: string;
    translationPolicyKeepManual: string;
    translationPolicyRemember: string;
    cancel: string;
  };
  pending?: boolean;
  onDraftChange?: (payload: {
    maps: LocaleCopyMaps;
    sourceLocale: string;
    manualLocalesByField: Record<string, string[]>;
  }) => void;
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
  const [localePending, setLocalePending] = useState<AppLocale | null>(null);
  const [localeError, setLocaleError] = useState<string | null>(null);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [policyPending, setPolicyPending] = useState(false);
  const [heldLocale, setHeldLocale] = useState<AppLocale | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const hydrated = useHydrated();

  useEffect(() => {
    if (!localePending) {
      setElapsedSec(0);
      return;
    }
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startedAt) / 1000));
    }, 250);
    return () => window.clearInterval(timer);
  }, [localePending]);

  useEffect(() => {
    if (open) return;
    setDrafts(maps);
    setManuals(existingManuals ?? {});
  }, [maps, existingManuals, open]);

  function emitDraft(nextMaps: LocaleCopyMaps, nextManuals: Record<string, string[]>) {
    onDraftChange?.({
      maps: nextMaps,
      sourceLocale,
      manualLocalesByField: nextManuals,
    });
  }

  function sourceTextFor(field: CopyFieldConfig): string {
    const override = sourceValuesByField?.[field.field];
    if (override != null && override.trim() !== "") {
      return override.trim();
    }
    return (drafts[field.mapKey]?.[sourceLocale] ?? "").trim();
  }

  function updateField(field: CopyFieldConfig, locale: AppLocale, value: string) {
    const nextDrafts = {
      ...drafts,
      [field.mapKey]: { ...(drafts[field.mapKey] ?? {}), [locale]: value },
    };
    const nextManuals = {
      ...manuals,
      [field.field]: [...new Set([...(manuals[field.field] ?? []), locale])],
    };
    setDrafts(nextDrafts);
    setManuals(nextManuals);
    emitDraft(nextDrafts, nextManuals);
  }

  function clearManualLocale(locale: AppLocale, from: Record<string, string[]>) {
    const next: Record<string, string[]> = {};
    for (const [field, locales] of Object.entries(from)) {
      next[field] = (locales ?? []).filter((item) => item !== locale);
    }
    return next;
  }

  async function runLocaleTranslate(targetLocale: AppLocale, policy?: RetranslatePolicy, remember?: boolean) {
    if (!workspaceId) return;
    const payloadFields = fields
      .map((field) => ({
        id: field.field,
        role: field.translateRole,
        sourceText: sourceTextFor(field),
      }))
      .filter((field) => field.sourceText !== "");
    if (payloadFields.length === 0) {
      setLocaleError(labels.translateLocaleEmpty);
      return;
    }

    setLocaleError(null);
    setLocalePending(targetLocale);
    try {
      const values = await translateOwnerCopyLocale(workspaceId, {
        sourceLocale,
        targetLocale,
        fields: payloadFields,
        manualLocalesByField: manuals,
        retranslatePolicy: policy,
        rememberRetranslatePolicy: remember,
      });
      if (Object.keys(values).length === 0) {
        return;
      }
      const nextDrafts = { ...drafts };
      for (const field of fields) {
        const translated = values[field.field];
        if (translated == null) continue;
        nextDrafts[field.mapKey] = { ...(nextDrafts[field.mapKey] ?? {}), [targetLocale]: translated };
      }
      const nextManuals = policy === "REPLACE_AUTO" ? clearManualLocale(targetLocale, manuals) : manuals;
      setDrafts(nextDrafts);
      if (policy === "REPLACE_AUTO") {
        setManuals(nextManuals);
      }
      emitDraft(nextDrafts, nextManuals);
    } catch (err) {
      if (err instanceof ApiRequestError && err.errorCode === "TRANSLATION_POLICY_REQUIRED") {
        setHeldLocale(targetLocale);
        setPolicyOpen(true);
      } else {
        setLocaleError(
          ownerTranslationErrorCopy(err instanceof Error ? err.message : null, {
            failed: labels.translationFailed,
            timedOut: labels.translationTimedOut,
          }),
        );
      }
    } finally {
      setLocalePending(null);
    }
  }

  return (
    <>
      <details
        className="rounded-xl border border-[var(--surface-border)] px-3 py-2"
        open={open}
        onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}
      >
        <summary className="cursor-pointer text-sm font-medium">{labels.title}</summary>
        <p className="mt-1 text-xs text-muted-foreground">{labels.hint}</p>
        {localeError ? <p className="mt-2 text-xs text-red-600">{localeError}</p> : null}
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
          {otherLocales.map((locale) => {
            const translating = localePending === locale;
            return (
              <fieldset
                key={locale}
                className="space-y-2 rounded-lg border border-[var(--surface-border)] p-3"
                aria-busy={translating}
              >
                <legend className="sr-only">{LOCALE_LABELS[locale]}</legend>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {LOCALE_LABELS[locale]}
                  </span>
                  {hydrated && workspaceId ? (
                    <button
                      type="button"
                      className="locale-translate-btn"
                      disabled={pending || localePending !== null}
                      onClick={() => void runLocaleTranslate(locale)}
                    >
                      {translating ? (
                        <Loader2 className="size-3.5 shrink-0 animate-spin" aria-hidden />
                      ) : (
                        <Languages className="size-3.5 shrink-0" aria-hidden />
                      )}
                      {translating ? labels.translationInProgress : labels.translateLocale}
                    </button>
                  ) : null}
                </div>
                {translating ? (
                  <div className="locale-translate-progress" role="status" aria-live="polite">
                    <p className="text-sm font-medium">
                      {interpolateLocaleTranslateCopy(labels.translateLocaleWorking, {
                        locale: LOCALE_LABELS[locale],
                      })}
                    </p>
                    <div className="locale-translate-progress-track" aria-hidden="true">
                      <span className="locale-translate-progress-fill" />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      <span className="tabular-nums">
                        {interpolateLocaleTranslateCopy(labels.translateLocaleElapsed, {
                          seconds: elapsedSec,
                        })}
                      </span>
                      {" · "}
                      {labels.translateLocaleWaitHint}
                    </p>
                  </div>
                ) : null}
                {fields.map((field) => (
                  <label key={field.field} className="block text-sm">
                    {field.label}
                    {field.multiline ? (
                      <textarea
                        className="mt-1 min-h-[4.5rem] w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
                        value={drafts[field.mapKey]?.[locale] ?? ""}
                        onChange={(e) => updateField(field, locale, e.target.value)}
                        disabled={translating}
                        suppressHydrationWarning
                      />
                    ) : (
                      <input
                        className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
                        value={drafts[field.mapKey]?.[locale] ?? ""}
                        onChange={(e) => updateField(field, locale, e.target.value)}
                        disabled={translating}
                        suppressHydrationWarning
                      />
                    )}
                  </label>
                ))}
              </fieldset>
            );
          })}
          <button
            type="submit"
            className="btn-secondary disabled:opacity-50"
            disabled={pending || localePending !== null}
          >
            {pending ? "…" : labels.save}
          </button>
        </form>
      </details>
      <TranslationPolicyDialog
        open={policyOpen}
        title={labels.translationPolicyTitle}
        body={labels.translationPolicyBody}
        replaceAutoLabel={labels.translationPolicyReplaceAuto}
        keepManualLabel={labels.translationPolicyKeepManual}
        rememberLabel={labels.translationPolicyRemember}
        cancelLabel={labels.cancel}
        pending={policyPending}
        onChoose={(policy, remember) => {
          if (!heldLocale) {
            setPolicyOpen(false);
            return;
          }
          if (policy === "KEEP_MANUAL") {
            setPolicyOpen(false);
            setHeldLocale(null);
            return;
          }
          setPolicyPending(true);
          void runLocaleTranslate(heldLocale, policy, remember).finally(() => {
            setPolicyPending(false);
            setPolicyOpen(false);
            setHeldLocale(null);
          });
        }}
        onCancel={() => {
          if (!policyPending) {
            setPolicyOpen(false);
            setHeldLocale(null);
          }
        }}
      />
    </>
  );
}

export function OwnerCopyTranslationsEditor({
  sourceLocale,
  maps,
  existingManuals,
  sourceValuesByField,
  workspaceId,
  labels,
  pending,
  onDraftChange,
  onSave,
}: {
  sourceLocale: string;
  maps: OwnerCopyMaps;
  existingManuals?: Record<string, string[]>;
  sourceValuesByField?: Record<string, string>;
  workspaceId?: string;
  labels: {
    title: string;
    hint: string;
    save: string;
    translateLocale: string;
    translateLocaleEmpty: string;
    translateLocaleWorking: string;
    translateLocaleWaitHint: string;
    translateLocaleElapsed: string;
    translationInProgress: string;
    translationFailed: string;
    translationTimedOut: string;
    translationPolicyTitle: string;
    translationPolicyBody: string;
    translationPolicyReplaceAuto: string;
    translationPolicyKeepManual: string;
    translationPolicyRemember: string;
    cancel: string;
    salonName: string;
    city: string;
    tagline: string;
    heroKicker: string;
    heroHint: string;
    about: string;
  };
  pending?: boolean;
  onDraftChange?: (payload: OwnerCopySavePayload) => void;
  onSave: (payload: OwnerCopySavePayload) => Promise<void>;
}) {
  const fields: CopyFieldConfig[] = [
    { field: "salonTitle", mapKey: "titlesByLocale", label: labels.salonName, translateRole: "salon name" },
    { field: "city", mapKey: "cityByLocale", label: labels.city, translateRole: "city" },
    { field: "tagline", mapKey: "taglineByLocale", label: labels.tagline, translateRole: "tagline" },
    { field: "heroKicker", mapKey: "heroKickerByLocale", label: labels.heroKicker, translateRole: "hero kicker" },
    { field: "heroHint", mapKey: "heroHintByLocale", label: labels.heroHint, translateRole: "hero hint" },
    {
      field: "about",
      mapKey: "aboutByLocale",
      label: labels.about,
      multiline: true,
      translateRole: "about HTML; preserve tags, translate text nodes only",
    },
  ];
  return (
    <CopyTranslationsEditor
      sourceLocale={sourceLocale}
      maps={maps}
      fields={fields}
      existingManuals={existingManuals}
      sourceValuesByField={sourceValuesByField}
      workspaceId={workspaceId}
      labels={{
        title: labels.title,
        hint: labels.hint,
        save: labels.save,
        translateLocale: labels.translateLocale,
        translateLocaleEmpty: labels.translateLocaleEmpty,
        translateLocaleWorking: labels.translateLocaleWorking,
        translateLocaleWaitHint: labels.translateLocaleWaitHint,
        translateLocaleElapsed: labels.translateLocaleElapsed,
        translationInProgress: labels.translationInProgress,
        translationFailed: labels.translationFailed,
        translationTimedOut: labels.translationTimedOut,
        translationPolicyTitle: labels.translationPolicyTitle,
        translationPolicyBody: labels.translationPolicyBody,
        translationPolicyReplaceAuto: labels.translationPolicyReplaceAuto,
        translationPolicyKeepManual: labels.translationPolicyKeepManual,
        translationPolicyRemember: labels.translationPolicyRemember,
        cancel: labels.cancel,
      }}
      pending={pending}
      onDraftChange={
        onDraftChange
          ? ({ maps: next, sourceLocale: src, manualLocalesByField }) => {
              onDraftChange({
                titlesByLocale: next.titlesByLocale ?? {},
                cityByLocale: next.cityByLocale ?? {},
                taglineByLocale: next.taglineByLocale ?? {},
                heroKickerByLocale: next.heroKickerByLocale ?? {},
                heroHintByLocale: next.heroHintByLocale ?? {},
                aboutByLocale: next.aboutByLocale ?? {},
                sourceLocale: src,
                manualLocalesByField,
              });
            }
          : undefined
      }
      onSave={async ({ maps: next, sourceLocale: src, manualLocalesByField }) => {
        await onSave({
          titlesByLocale: next.titlesByLocale ?? {},
          cityByLocale: next.cityByLocale ?? {},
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