"use client";

import { FormEvent, useState } from "react";
import { LegalShell } from "@/components/legal/LegalShell";
import type { AppLocale } from "@/lib/i18n/locales";
import { legalStrings } from "@/lib/i18n/legal-strings";
import {
  submitContentReport,
  type ContentReportKind,
} from "@/lib/legal/contentReportApi";
import { authLockMessage } from "@/lib/auth/authHttpError";
import { useSubmitLock } from "@/lib/auth/useSubmitLock";
import { bookslotTranslations } from "@/lib/i18n/bookslotTranslations";
import { intakeError } from "@/lib/legal/intakeError";

const KINDS: ContentReportKind[] = ["copyright", "personal_data", "illegal", "other"];

export function ContentReportForm({ locale }: { locale: AppLocale }) {
  const t = legalStrings(locale);
  const waitButton = bookslotTranslations(locale).auth.waitButton;
  const lock = useSubmitLock({ template: t.formErrorRateLimited, waitButton });
  const [hostLabel, setHostLabel] = useState("");
  const [url, setUrl] = useState("");
  const [kind, setKind] = useState<ContentReportKind>("copyright");
  const [email, setEmail] = useState("");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (lock.locked) return;
    setError(null);
    if (!email.trim() || !details.trim() || (!hostLabel.trim() && !url.trim())) {
      setError(t.formErrorRequired);
      return;
    }
    setBusy(true);
    try {
      await submitContentReport({
        hostLabel: hostLabel.trim() || undefined,
        url: url.trim() || undefined,
        kind,
        email: email.trim(),
        details: details.trim(),
      });
      setDone(true);
    } catch (err) {
      setError(
        lock.applyLockFromUnknown(err) ??
          intakeError(err, t.formErrorRateLimited, t.formErrorRequired, t.formErrorGeneric),
      );
    } finally {
      setBusy(false);
    }
  }

  const kindLabel: Record<ContentReportKind, string> = {
    copyright: t.reportKindCopyright,
    personal_data: t.reportKindPersonalData,
    illegal: t.reportKindIllegal,
    other: t.reportKindOther,
  };

  return (
    <LegalShell title={t.reportTitle} locale={locale}>
      <p>{t.reportIntro}</p>
      {done ? (
        <p role="status">{t.reportSuccess}</p>
      ) : (
        <form onSubmit={(event) => void onSubmit(event)} className="glass-panel space-y-4 rounded-2xl p-5">
          <label className="block space-y-1 text-sm font-medium">
            {t.reportHostLabel}
            <input
              className="field-control focus-ring mt-1 w-full"
              value={hostLabel}
              onChange={(e) => setHostLabel(e.target.value)}
            />
          </label>
          <label className="block space-y-1 text-sm font-medium">
            {t.reportUrl}
            <input
              className="field-control focus-ring mt-1 w-full"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              type="url"
            />
          </label>
          <label className="block space-y-1 text-sm font-medium">
            {t.reportKind}
            <select
              className="field-control focus-ring mt-1 w-full"
              value={kind}
              onChange={(e) => setKind(e.target.value as ContentReportKind)}
            >
              {KINDS.map((value) => (
                <option key={value} value={value}>
                  {kindLabel[value]}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1 text-sm font-medium">
            {t.reportEmail}
            <input
              className="field-control focus-ring mt-1 w-full"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              type="email"
              autoComplete="email"
            />
          </label>
          <label className="block space-y-1 text-sm font-medium">
            {t.reportDetails}
            <textarea
              className="field-control focus-ring mt-1 min-h-28 w-full"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              required
            />
          </label>
          {error ? (
            <p role="alert" className="text-sm text-red-600">
              {lock.locked ? authLockMessage(t.formErrorRateLimited, lock.remainingSeconds) : error}
            </p>
          ) : null}
          <button type="submit" className="btn-primary focus-ring" disabled={busy || lock.submitDisabled}>
            {lock.locked ? lock.waitLabel : t.reportSubmit}
          </button>
        </form>
      )}
    </LegalShell>
  );
}
