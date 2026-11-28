"use client";

import { Globe, Link2 } from "lucide-react";
import { CurrencySelect } from "@/components/bookslot/CurrencySelect";
import { HOST_LABEL_RESERVED, previewHostUrls } from "@/lib/bookslot/hostLabel";
import type { HostLabelAvailabilityDto } from "@/lib/bookslot/onboardingApi";
import type { OnboardingCopy } from "@/lib/i18n/onboarding-strings";

export function StepHost({
  copy,
  rawLabel,
  sanitized,
  valid,
  availability,
  checking,
  fetchFailed,
  locked,
  currency,
  onChange,
  onCurrency,
  onRetry,
}: {
  copy: OnboardingCopy;
  rawLabel: string;
  sanitized: string;
  valid: boolean;
  availability: HostLabelAvailabilityDto | null;
  checking: boolean;
  fetchFailed: boolean;
  locked: boolean;
  currency: string;
  onChange: (value: string) => void;
  onCurrency: (value: string) => void;
  onRetry: () => void;
}) {
  const preview = sanitized ? previewHostUrls(sanitized) : null;
  const showTransliterationHint = /[^\u0000-\u007f]/.test(rawLabel) && Boolean(sanitized);
  const reason = availability?.reason;
  const reserved = HOST_LABEL_RESERVED.has(sanitized);
  const status = checking
    ? copy.availabilityChecking
    : fetchFailed
      ? copy.availabilityFetchFailed
      : reason === "ok"
        ? copy.availabilityOk
        : reason === "taken"
          ? copy.availabilityTaken
          : reserved || reason === "reserved"
            ? copy.availabilityReserved
            : sanitized && !valid
              ? copy.availabilityInvalid
              : reason === "invalid"
                ? copy.availabilityInvalid
                : null;
  const alert = Boolean(status && !checking && (fetchFailed || reason !== "ok"));

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Globe className="size-5 text-[var(--accent)]" aria-hidden />
        <h2 className="text-xl font-semibold">{copy.hostTitle}</h2>
      </div>
      <p className="text-sm text-muted-foreground">{copy.hostHint}</p>
      <label className="block text-sm font-medium">
        {copy.steps[0]}
        <input
          className="field-control focus-ring mt-2 font-mono"
          value={rawLabel}
          onChange={(ev) => onChange(ev.target.value)}
          placeholder={copy.hostPlaceholder}
          readOnly={locked}
          disabled={locked}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
        />
      </label>
      {showTransliterationHint ? (
        <p className="text-sm text-muted-foreground">
          {copy.hostTransliterated.replace("{label}", sanitized)}
        </p>
      ) : null}
      <label className="block text-sm font-medium">
        {copy.currencyLabel}
        <CurrencySelect value={currency} onChange={onCurrency} />
        <span className="mt-1 block text-xs font-normal text-muted-foreground">{copy.currencyHint}</span>
      </label>
      {preview ? (
        <div className="rounded-2xl border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--background)_70%,transparent)] p-4">
          <p className="flex items-center gap-2 text-sm font-medium">
            <Link2 className="size-4 text-[var(--accent)]" aria-hidden />
            {copy.previewTitle}
          </p>
          <p className="mt-2 font-mono text-sm">{preview.production}</p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">{preview.local}</p>
        </div>
      ) : null}
      {status ? (
        <p className="text-sm" role={alert ? "alert" : undefined}>
          {status}
        </p>
      ) : null}
      {fetchFailed && !checking ? (
        <button type="button" className="btn-secondary focus-ring" onClick={onRetry}>
          {copy.availabilityRetry}
        </button>
      ) : null}
    </div>
  );
}
