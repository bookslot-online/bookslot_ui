"use client";

import { FormEvent, useState } from "react";
import { LegalShell } from "@/components/legal/LegalShell";
import type { AppLocale } from "@/lib/i18n/locales";
import { legalStrings } from "@/lib/i18n/legal-strings";
import { authLockMessage } from "@/lib/auth/authHttpError";
import { useSubmitLock } from "@/lib/auth/useSubmitLock";
import { bookslotTranslations } from "@/lib/i18n/bookslotTranslations";
import { intakeError } from "@/lib/legal/intakeError";
import { submitPrivacyDeletionRequest } from "@/lib/legal/privacyDeletionApi";

export function DeleteRequestForm({ locale }: { locale: AppLocale }) {
  const t = legalStrings(locale);
  const waitButton = bookslotTranslations(locale).auth.waitButton;
  const lock = useSubmitLock({ template: t.formErrorRateLimited, waitButton });
  const [hostLabel, setHostLabel] = useState("");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (lock.locked) return;
    setError(null);
    if (!phone.trim()) {
      setError(t.formErrorRequired);
      return;
    }
    setBusy(true);
    try {
      await submitPrivacyDeletionRequest({
        hostLabel: hostLabel.trim() || undefined,
        phone: phone.trim(),
        name: name.trim() || undefined,
        message: message.trim() || undefined,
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

  return (
    <LegalShell title={t.deleteRequestTitle} locale={locale}>
      <p>{t.deleteRequestIntro}</p>
      {done ? (
        <p role="status">{t.deleteRequestSuccess}</p>
      ) : (
        <form onSubmit={(event) => void onSubmit(event)} className="glass-panel space-y-4 rounded-2xl p-5">
          <label className="block space-y-1 text-sm font-medium">
            {t.deleteRequestHostLabel}
            <input
              className="field-control focus-ring mt-1 w-full"
              value={hostLabel}
              onChange={(e) => setHostLabel(e.target.value)}
              autoComplete="organization"
            />
          </label>
          <label className="block space-y-1 text-sm font-medium">
            {t.deleteRequestPhone}
            <input
              className="field-control focus-ring mt-1 w-full"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              type="tel"
              autoComplete="tel"
            />
          </label>
          <label className="block space-y-1 text-sm font-medium">
            {t.deleteRequestName}
            <input
              className="field-control focus-ring mt-1 w-full"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
            />
          </label>
          <label className="block space-y-1 text-sm font-medium">
            {t.deleteRequestMessage}
            <textarea
              className="field-control focus-ring mt-1 min-h-24 w-full"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </label>
          {error ? (
            <p role="alert" className="text-sm text-red-600">
              {lock.locked ? authLockMessage(t.formErrorRateLimited, lock.remainingSeconds) : error}
            </p>
          ) : null}
          <button type="submit" className="btn-primary focus-ring" disabled={busy || lock.submitDisabled}>
            {lock.locked ? lock.waitLabel : t.deleteRequestSubmit}
          </button>
        </form>
      )}
    </LegalShell>
  );
}
