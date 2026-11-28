"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import { CurrencySelect } from "@/components/bookslot/CurrencySelect";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import {
  isAbortError,
  resolveAvailabilityView,
  shouldApplyAvailabilityResult,
} from "@/lib/bookslot/availabilityRequest";
import { canCreateHost, hostAvailabilityLine } from "@/lib/bookslot/hostAvailabilityCopy";
import { isValidHostLabel, sanitizeHostLabel } from "@/lib/bookslot/hostLabel";
import {
  fetchHostLabelAvailability,
  type HostLabelAvailabilityDto,
  type HostLabelAvailabilityReason,
} from "@/lib/bookslot/onboardingApi";
import { isHostLabelTakenError } from "@/lib/bookslot/onboardingErrors";
import { platformStudioHref } from "@/lib/bookslot/platformSupportWorkspace";
import { createPlatformWorkspace } from "@/lib/bookslot/platformWorkspaceApi";
import { platformClaimStrings } from "@/lib/i18n/platform-claim-strings";

const HOST_DEBOUNCE_MS = 400;

export default function NewPlatformSitePage() {
  const router = useRouter();
  const { locale } = useAppLocale();
  const copy = platformClaimStrings(locale);
  const [host, setHost] = useState("");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [currency, setCurrency] = useState("UAH");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [remoteAvailability, setRemoteAvailability] = useState<{
    label: string;
    dto: HostLabelAvailabilityDto;
  } | null>(null);
  const [fetchErrorLabel, setFetchErrorLabel] = useState<string | null>(null);
  const availSeqRef = useRef(0);
  const label = sanitizeHostLabel(host);
  const valid = isValidHostLabel(label);
  const availabilityView = resolveAvailabilityView({
    valid,
    ownLabel: false,
    sanitized: label,
    remote: remoteAvailability,
    fetchErrorLabel,
  });
  const availability = availabilityView.kind === "result" ? availabilityView.dto : null;
  const checking = availabilityView.kind === "checking";
  const reason: HostLabelAvailabilityReason | null = availability?.reason ?? null;
  const localInvalid = Boolean(label) && !valid;
  const blockingReason = reason === "taken" || reason === "reserved" || reason === "invalid" || localInvalid;
  const canSubmit = canCreateHost({ valid, checking, reason });

  useEffect(() => {
    if (!valid) {
      availSeqRef.current += 1;
      return;
    }
    const requestId = ++availSeqRef.current;
    const controller = new AbortController();
    const requested = label;
    const handle = window.setTimeout(() => {
      fetchHostLabelAvailability(requested, { signal: controller.signal })
        .then((dto) => {
          const stale = requestId !== availSeqRef.current;
          if (
            !shouldApplyAvailabilityResult({
              requestedLabel: requested,
              currentLabel: stale ? "" : requested,
              aborted: controller.signal.aborted || stale,
            })
          ) {
            return;
          }
          setFetchErrorLabel(null);
          setRemoteAvailability({ label: requested, dto });
        })
        .catch((err) => {
          const stale = requestId !== availSeqRef.current;
          if (
            isAbortError(err) ||
            !shouldApplyAvailabilityResult({
              requestedLabel: requested,
              currentLabel: stale ? "" : requested,
              aborted: controller.signal.aborted || stale,
            })
          ) {
            return;
          }
          setRemoteAvailability(null);
          setFetchErrorLabel(requested);
        });
    }, HOST_DEBOUNCE_MS);
    return () => {
      window.clearTimeout(handle);
      controller.abort();
      if (availSeqRef.current === requestId) availSeqRef.current += 1;
    };
  }, [label, valid]);

  let statusLine: string | null = null;
  if (localInvalid || reason === "invalid" || reason === "reserved") {
    statusLine = copy.hostHint;
  } else if (checking) {
    statusLine = copy.hostChecking;
  } else if (reason === "ok") {
    statusLine = hostAvailabilityLine(copy.hostFree, label);
  } else if (reason === "taken") {
    statusLine = hostAvailabilityLine(copy.hostTaken, label);
  } else {
    statusLine = `${label || "marianails"}.bookslot.online — ${copy.hostHint}`;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!canSubmit) {
      if (!isValidHostLabel(label)) setError(copy.hostHint);
      return;
    }
    setPending(true);
    try {
      const created = await createPlatformWorkspace({
        hostLabel: label,
        defaultCurrency: currency,
        displayName: name.trim() || undefined,
        city: city.trim() || undefined,
      });
      router.replace(platformStudioHref(created.workspace.id));
    } catch (err) {
      if (isHostLabelTakenError(err)) {
        setRemoteAvailability({ label, dto: { available: false, reason: "taken" } });
        setFetchErrorLabel(null);
        return;
      }
      setError(err instanceof Error ? err.message : copy.loadError);
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="glass-panel mx-auto max-w-lg space-y-4 rounded-2xl p-6" onSubmit={onSubmit}>
      <Link href="/admin/platform/sites" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
        {copy.backToList}
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight">{copy.newCta}</h1>
      <label className="block text-sm font-medium">
        {copy.hostLabel}
        <input
          className="field-control focus-ring mt-1.5"
          value={host}
          onChange={(ev) => setHost(ev.target.value)}
          aria-invalid={blockingReason || undefined}
        />
        <p
          className={`mt-1 text-xs ${blockingReason ? "text-[var(--danger)]" : "text-muted-foreground"}`}
          role={blockingReason ? "alert" : undefined}
        >
          {statusLine}
        </p>
      </label>
      <label className="block text-sm font-medium">
        {copy.displayName}
        <input className="field-control focus-ring mt-1.5" value={name} onChange={(ev) => setName(ev.target.value)} />
      </label>
      <label className="block text-sm font-medium">
        {copy.city}
        <input className="field-control focus-ring mt-1.5" value={city} onChange={(ev) => setCity(ev.target.value)} />
      </label>
      <CurrencySelect value={currency} onChange={setCurrency} />
      {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
      <button type="submit" className="btn-primary" disabled={pending || !canSubmit}>
        {copy.createSubmit}
      </button>
    </form>
  );
}
