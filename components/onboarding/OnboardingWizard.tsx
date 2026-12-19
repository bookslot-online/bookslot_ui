"use client";

import { useEffect, useRef, useState } from "react";
import { navigateDocument } from "@/lib/admin/adminDocumentNav";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ApiRequestError } from "@/lib/api";
import { getBearerToken, applyAuthSessionForToken } from "@/lib/auth/authSession";
import { readWorkspaceIdFromToken } from "@/lib/auth/jwtWorkspace";
import { defaultCurrencyForLocale, normalizeCurrency } from "@/lib/bookslot/currency";
import {
  clearOnboardingDraft,
  readOnboardingDraft,
  resolveOnboardingDraftRestore,
  shouldPersistOnboardingDraft,
  writeOnboardingDraft,
} from "@/lib/bookslot/onboardingDraft";
import { isValidHostLabel, sanitizeHostLabel } from "@/lib/bookslot/hostLabel";
import {
  createOnboardingWorkspace,
  fetchHostLabelAvailability,
  publishOnboardingWorkspace,
  putOnboardingTreatments,
  type HostLabelAvailabilityDto,
} from "@/lib/bookslot/onboardingApi";
import {
  draftsFromAdminTreatments,
  isCompleteOnboardingTreatment,
  toOnboardingTreatments,
  type OnboardingTreatmentDraft,
} from "@/lib/bookslot/onboardingTreatments";
import { fetchAdminTreatments } from "@/lib/bookslot/treatmentsAdminApi";
import { defaultWeeklyHours, normalizeWeeklyHours } from "@/lib/bookslot/weeklyHours";
import {
  isAbortError,
  resolveAvailabilityView,
  shouldApplyAvailabilityResult,
} from "@/lib/bookslot/availabilityRequest";
import { publishedPlatformAdminUrl, publishedStorefrontUrl } from "@/lib/bookslot/onboardingPublishUrl";
import { isHostLabelTakenError, isWorkspaceAlreadyExistsError } from "@/lib/bookslot/onboardingErrors";
import {
  ONBOARDING_TOTAL_STEPS,
  initialOnboardingStep,
  readOnboardingUiStep,
  shouldRedirectPublishedOnboarding,
  writeOnboardingUiStep,
} from "@/lib/bookslot/onboardingStep";
import { fetchCurrentUser } from "@/lib/users/meApi";
import { onboardingBrandPatch } from "@/lib/bookslot/onboardingCopy";
import { pickLocalized } from "@/lib/bookslot/localized";
import { writeTranslationJobDismissed } from "@/lib/bookslot/translationJobUi";
import { fetchAdminWorkspace, patchAdminWorkspace, type WorkspaceAdminDto } from "@/lib/bookslot/workspaceAdminApi";
import { salonThemeStyle, workspaceBrandColors } from "@/lib/theme/salonAccent";
import { AccountMenu } from "@/components/platform/AccountMenu";
import { PlatformWordmark } from "@/components/platform/PlatformHeader";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { onboardingStrings } from "@/lib/i18n/onboarding-strings";
import { StepBrand } from "./StepBrand";
import { StepHost } from "./StepHost";
import { StepPublish } from "./StepPublish";
import { StepServices } from "./StepServices";

const HOST_DEBOUNCE_MS = 400;
const TOTAL_STEPS = ONBOARDING_TOTAL_STEPS;
const IMPLEMENTED_STEPS = ONBOARDING_TOTAL_STEPS;

function hydrateFromWorkspace(w: WorkspaceAdminDto, locale: string) {
  return {
    rawLabel: w.hostLabel ?? "",
    displayName: pickLocalized(w.titlesByLocale, locale),
    tagline: pickLocalized(w.taglineByLocale, locale),
    about: pickLocalized(w.aboutByLocale, locale),
    currency: normalizeCurrency(w.defaultCurrency),
  };
}

function errorText(err: unknown, fallback: string): string {
  if (err instanceof ApiRequestError) {
    const body = err.message;
    if (body.includes("host_label_taken") || body.includes("taken")) return body;
    try {
      const parsed = JSON.parse(body) as { message?: string };
      return parsed.message || fallback;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

export function OnboardingWizard() {
  const { locale } = useAppLocale();
  const copy = onboardingStrings(locale);

  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(1);
  const [workspace, setWorkspace] = useState<WorkspaceAdminDto | null>(null);
  const [rawLabel, setRawLabel] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [tagline, setTagline] = useState("");
  const [about, setAbout] = useState("");
  const [currency, setCurrency] = useState(() => defaultCurrencyForLocale(locale));
  const [treatments, setTreatments] = useState<OnboardingTreatmentDraft[]>([]);
  const [phone, setPhone] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [draftOwner, setDraftOwner] = useState("");
  const [pending, setPending] = useState(false);
  const [publishedOk, setPublishedOk] = useState(false);
  const [liveUrl, setLiveUrl] = useState<string | null>(null);
  const [contentResponsibilityAccepted, setContentResponsibilityAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [remoteAvailability, setRemoteAvailability] = useState<{
    label: string;
    dto: HostLabelAvailabilityDto;
  } | null>(null);
  const [fetchErrorLabel, setFetchErrorLabel] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  const sanitized = sanitizeHostLabel(rawLabel);
  const profilePhoneRef = useRef("");
  const draftOwnerRef = useRef("");
  const availSeqRef = useRef(0);
  const valid = isValidHostLabel(sanitized);
  const ownLabel = Boolean(workspace && workspace.hostLabel === sanitized);
  const availabilityView = resolveAvailabilityView({
    valid,
    ownLabel,
    sanitized,
    remote: remoteAvailability,
    fetchErrorLabel,
  });
  const availability = availabilityView.kind === "result" ? availabilityView.dto : null;
  const checking = availabilityView.kind === "checking";
  const fetchFailed = availabilityView.kind === "fetchError";
  const labelLocked = Boolean(workspace?.hostLabel);

  function silenceTranslationDialog(workspaceId: string) {
    writeTranslationJobDismissed(workspaceId, true);
  }

  function applyWorkspace(w: WorkspaceAdminDto) {
    setWorkspace(w);
    const fields = hydrateFromWorkspace(w, locale);
    setRawLabel(fields.rawLabel);
    if (fields.displayName) setDisplayName(fields.displayName);
    setTagline(fields.tagline);
    setAbout(fields.about);
    setCurrency(fields.currency);
    setPhone((w.phoneE164 ?? "").trim() || profilePhoneRef.current);
    setAddressLine(w.addressLine ?? "");
    setCity(w.city ?? "");
  }

  async function persistDefaultWeeklyHours(ws: WorkspaceAdminDto): Promise<WorkspaceAdminDto> {
    if (ws.weeklyHours?.length) return ws;
    try {
      return await patchAdminWorkspace(
        ws.id,
        { weeklyHours: normalizeWeeklyHours(defaultWeeklyHours()) },
        true,
      );
    } catch {
      return ws;
    }
  }

  function showLivePanel(w: WorkspaceAdminDto) {
    const host = w.hostLabel ?? "";
    setLiveUrl(publishedStorefrontUrl(host, window.location.hostname, window.location.port));
    setPublishedOk(true);
  }

  useEffect(() => {
    let cancelled = false;
    const token = getBearerToken();
    if (!token) {
      navigateDocument("/auth/register?next=/onboarding", "replace");
      return;
    }
    const stored = readOnboardingUiStep();
    const workspaceId = readWorkspaceIdFromToken(token);
    const applyRestoredDraft = (
      w: WorkspaceAdminDto | null,
      drafts: OnboardingTreatmentDraft[] = [],
      owner = draftOwnerRef.current,
    ) => {
      const restored = resolveOnboardingDraftRestore({
        draft: readOnboardingDraft(owner),
        hasWorkspace: Boolean(w),
        workspaceTitle: w ? pickLocalized(w.titlesByLocale, locale) : "",
        hostLocked: Boolean(w?.hostLabel),
        serverTreatments: drafts,
        published: Boolean(w?.published),
      });
      if (restored.displayName) setDisplayName(restored.displayName);
      if (restored.rawLabel) setRawLabel(restored.rawLabel);
      setTreatments(restored.treatments);
    };
    const finish = (
      w: WorkspaceAdminDto | null,
      drafts?: OnboardingTreatmentDraft[],
      uiStep = stored,
    ) => {
      if (cancelled) return;
      if (w) applyWorkspace(w);
      else if (profilePhoneRef.current) {
        setPhone((current) => current || profilePhoneRef.current);
      }
      applyRestoredDraft(w, drafts ?? [], draftOwnerRef.current);
      setStep(initialOnboardingStep(workspaceId, uiStep));
      setReady(true);
    };
    const loadProfilePhone = fetchCurrentUser()
      .then((user) => {
        const fromProfile = user.phone?.trim() ?? "";
        profilePhoneRef.current = fromProfile;
        if (fromProfile && !cancelled) setPhone((current) => current || fromProfile);
        const fromName = [user.firstName, user.lastName]
          .map((part) => part?.trim() ?? "")
          .filter((part) => part && part !== "—")
          .join(" ")
          .trim();
        if (fromName && !cancelled) setDisplayName((current) => current || fromName);
        const owner = (user.login || user.email || "").trim();
        draftOwnerRef.current = owner;
        if (!cancelled) setDraftOwner(owner);
      })
      .catch(() => undefined);
    if (!workspaceId) {
      void loadProfilePhone.then(() => finish(null));
      return () => {
        cancelled = true;
      };
    }
    void Promise.all([fetchAdminWorkspace(workspaceId, true), loadProfilePhone])
      .then(async ([w]) => {
        if (shouldRedirectPublishedOnboarding(w)) {
          if (!cancelled) navigateDocument("/admin/calendar", "replace");
          return;
        }
        let drafts: OnboardingTreatmentDraft[] = [];
        try {
          drafts = draftsFromAdminTreatments(await fetchAdminTreatments(w.id));
        } catch {
          drafts = [];
        }
        if (w.published) {
          if (!cancelled) showLivePanel(w);
          finish(w, drafts, TOTAL_STEPS);
          return;
        }
        finish(w, drafts);
      })
      .catch(() => finish(null));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    writeOnboardingUiStep(step);
  }, [ready, step]);

  useEffect(() => {
    if (
      !shouldPersistOnboardingDraft({
        ready,
        published: workspace?.published,
        publishedOk,
        liveUrl,
      })
    ) {
      return;
    }
    writeOnboardingDraft({ displayName, rawLabel, treatments }, draftOwnerRef.current || draftOwner);
  }, [displayName, draftOwner, liveUrl, publishedOk, rawLabel, ready, treatments, workspace]);

  useEffect(() => {
    if (!valid || ownLabel) {
      availSeqRef.current += 1;
      return;
    }
    const requestId = ++availSeqRef.current;
    const controller = new AbortController();
    const requested = sanitized;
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
  }, [ownLabel, retryTick, sanitized, valid]);

  function go(next: number) {
    setError(null);
    setStep(Math.min(TOTAL_STEPS, Math.max(1, next)));
  }

  async function onNext() {
    setError(null);
    if (step === 1) {
      if (workspace) {
        if (workspace.hostLabel !== sanitized) setRawLabel(workspace.hostLabel);
        setPending(true);
        try {
          let nextWs = workspace;
          if (workspace.defaultCurrency !== currency) {
            nextWs = await patchAdminWorkspace(workspace.id, { defaultCurrency: currency });
          }
          nextWs = await persistDefaultWeeklyHours(nextWs);
          applyWorkspace(nextWs);
        } catch (err) {
          setError(errorText(err, copy.saveFailed));
          return;
        } finally {
          setPending(false);
        }
        go(2);
        return;
      }
      if (!valid || !availability?.available) return;
      setPending(true);
      try {
        const created = await createOnboardingWorkspace(sanitized, currency);
        if (created.accessToken) applyAuthSessionForToken(created.accessToken);
        const withHours = await persistDefaultWeeklyHours(created.workspace);
        applyWorkspace(withHours);
        go(2);
      } catch (err) {
        if (isWorkspaceAlreadyExistsError(err)) {
          const id = readWorkspaceIdFromToken(getBearerToken());
          if (id) {
            try {
              const existing = await persistDefaultWeeklyHours(await fetchAdminWorkspace(id, true));
              applyWorkspace(existing);
              go(2);
              return;
            } catch {
              /* fall through */
            }
          }
          setError(errorText(err, copy.saveFailed));
          return;
        }
        setError(isHostLabelTakenError(err) ? copy.availabilityTaken : errorText(err, copy.saveFailed));
      } finally {
        setPending(false);
      }
      return;
    }
    if (step === 2) {
      if (!workspace) {
        go(1);
        return;
      }
      setPending(true);
      try {
        const patched = await patchAdminWorkspace(
          workspace.id,
          onboardingBrandPatch(locale, displayName, tagline, about),
        );
        silenceTranslationDialog(workspace.id);
        applyWorkspace(patched);
        go(3);
      } catch (err) {
        setError(errorText(err, copy.saveFailed));
      } finally {
        setPending(false);
      }
      return;
    }
    if (step === 3) {
      if (!workspace) {
        go(1);
        return;
      }
      const complete = treatments.filter(isCompleteOnboardingTreatment);
      if (complete.length < 1) {
        setError(copy.servicesRequired);
        return;
      }
      setPending(true);
      try {
        const saved = await putOnboardingTreatments(
          workspace.id,
          toOnboardingTreatments(complete, currency, locale),
          locale,
        );
        silenceTranslationDialog(workspace.id);
        setTreatments(draftsFromAdminTreatments(saved));
        go(4);
      } catch (err) {
        setError(errorText(err, copy.saveFailed));
      } finally {
        setPending(false);
      }
      return;
    }
    if (step === 4) {
      if (!workspace) {
        go(1);
        return;
      }
      if (!contentResponsibilityAccepted) return;
      setPending(true);
      try {
        const withHours = await persistDefaultWeeklyHours(workspace);
        applyWorkspace(withHours);
        await publishOnboardingWorkspace(withHours.id, new Date().toISOString());
        clearOnboardingDraft();
        showLivePanel(withHours);
      } catch (err) {
        setError(errorText(err, copy.publishFailed));
      } finally {
        setPending(false);
      }
      return;
    }
    if (step < TOTAL_STEPS) go(step + 1);
  }

  const hasService = treatments.some(isCompleteOnboardingTreatment);
  const nextDisabled =
    pending ||
    (step === 4 && (publishedOk || !contentResponsibilityAccepted)) ||
    (step === 1 && !workspace && (!valid || checking || fetchFailed || !availability?.available)) ||
    (step === 2 && !displayName.trim()) ||
    (step === 3 && !hasService) ||
    step > IMPLEMENTED_STEPS;

  if (!ready) {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl items-center justify-center px-4">
        <p className="text-sm text-muted-foreground">…</p>
      </main>
    );
  }

  return (
    <div
      className={`mx-auto flex min-h-screen max-w-lg flex-col px-4 py-5${workspace ? " salon-brand-themed" : ""}`}
      style={workspace ? salonThemeStyle(workspaceBrandColors(workspace)) : undefined}
    >
      <header className="flex items-center justify-between gap-4">
        <PlatformWordmark label={copy.brandLabel} className="h-8" />
        <AccountMenu />
      </header>

      <ol className="mt-5 grid grid-cols-4 gap-2" aria-label={copy.progressLabel}>
        {copy.steps.map((label, index) => {
          const n = index + 1;
          const current = n === step;
          const done = n < step;
          return (
            <li key={label} className="min-w-0">
              <div
                className="h-2 rounded-full"
                style={{
                  background: current || done ? "var(--accent)" : "color-mix(in srgb, var(--accent) 22%, transparent)",
                  opacity: current || done ? 1 : 0.5,
                }}
              />
              <span className="mt-2 hidden truncate text-[10px] text-muted-foreground sm:block">{label}</span>
            </li>
          );
        })}
      </ol>

      <section className="glass-panel-strong mt-5 overflow-hidden rounded-[1.75rem] p-5 sm:p-6">
        {step === 1 ? (
          <StepHost
            copy={copy}
            rawLabel={rawLabel}
            sanitized={sanitized}
            valid={valid}
            availability={availability}
            checking={checking}
            fetchFailed={fetchFailed}
            locked={labelLocked}
            currency={currency}
            onChange={setRawLabel}
            onCurrency={setCurrency}
            onRetry={() => {
              setFetchErrorLabel(null);
              setRetryTick((n) => n + 1);
            }}
          />
        ) : null}
        {step === 2 ? (
          <StepBrand
            copy={copy}
            displayName={displayName}
            tagline={tagline}
            about={about}
            onDisplayName={setDisplayName}
            onTagline={setTagline}
            onAbout={setAbout}
          />
        ) : null}
        {step === 3 ? (
          <StepServices
            copy={copy}
            treatments={treatments}
            defaultCurrency={currency}
            onChange={setTreatments}
          />
        ) : null}
        {step === 4 ? (
          <StepPublish
            copy={copy}
            hostLabel={workspace?.hostLabel ?? sanitized}
            displayName={displayName}
            serviceCount={treatments.filter(isCompleteOnboardingTreatment).length}
            city={city}
            addressLine={addressLine}
            phone={phone}
            liveUrl={liveUrl}
            adminUrl={
              liveUrl && typeof window !== "undefined"
                ? publishedPlatformAdminUrl(window.location.origin)
                : null
            }
            contentResponsibilityAccepted={contentResponsibilityAccepted}
            onContentResponsibilityAccepted={setContentResponsibilityAccepted}
          />
        ) : null}

        {error ? (
          <p className="mt-4 text-sm text-[var(--danger)]" role="alert">
            {error}
          </p>
        ) : null}

        {liveUrl ? null : (
          <div className="mt-5 flex items-center justify-between gap-4">
            <button
              type="button"
              className="btn-secondary focus-ring"
              disabled={step <= 1 || pending}
              onClick={() => go(step - 1)}
            >
              <ArrowLeft className="size-4" aria-hidden />
              {copy.back}
            </button>
            <button
              type="button"
              className="btn-primary focus-ring"
              disabled={nextDisabled}
              aria-busy={pending}
              onClick={() => void onNext()}
            >
              {step === 4 ? copy.publish : copy.next}
              {step === 4 ? null : <ArrowRight className="size-4" aria-hidden />}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
