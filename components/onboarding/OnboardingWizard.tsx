"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays } from "lucide-react";
import { ApiRequestError } from "@/lib/api";
import { getBearerToken, applyAuthSessionForToken } from "@/lib/auth/authSession";
import { readWorkspaceIdFromToken } from "@/lib/auth/jwtWorkspace";
import { isValidHostLabel, sanitizeHostLabel } from "@/lib/bookslot/hostLabel";
import {
  createOnboardingWorkspace,
  fetchHostLabelAvailability,
  publishOnboardingWorkspace,
  putOnboardingTreatments,
  type HostLabelAvailabilityDto,
} from "@/lib/bookslot/onboardingApi";
import { publishedStorefrontUrl } from "@/lib/bookslot/onboardingPublishUrl";
import {
  draftsFromAdminTreatments,
  isCompleteOnboardingTreatment,
  toOnboardingTreatments,
  type OnboardingTreatmentDraft,
} from "@/lib/bookslot/onboardingTreatments";
import { fetchAdminTreatments } from "@/lib/bookslot/treatmentsAdminApi";
import type { WeeklyHourBlock } from "@/lib/bookslot/types";
import { defaultWeeklyHours, normalizeWeeklyHours } from "@/lib/bookslot/weeklyHours";
import {
  isAbortError,
  resolveAvailabilityView,
  shouldApplyAvailabilityResult,
} from "@/lib/bookslot/availabilityRequest";
import { isHostLabelTakenError, isWorkspaceAlreadyExistsError } from "@/lib/bookslot/onboardingErrors";
import {
  initialOnboardingStep,
  readOnboardingUiStep,
  shouldRedirectPublishedOnboarding,
  writeOnboardingUiStep,
} from "@/lib/bookslot/onboardingStep";
import { fetchAdminWorkspace, patchAdminWorkspace, type WorkspaceAdminDto } from "@/lib/bookslot/workspaceAdminApi";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { setLocaleCookie } from "@/lib/i18n/localeCookie";
import { clampOnboardingLocale, onboardingStrings } from "@/lib/i18n/onboarding-strings";
import { StepBrand } from "./StepBrand";
import { StepContact } from "./StepContact";
import { StepHost } from "./StepHost";
import { StepPublish } from "./StepPublish";
import { StepServices } from "./StepServices";
import { StepVisual } from "./StepVisual";

const HOST_DEBOUNCE_MS = 400;
const TOTAL_STEPS = 6;
const IMPLEMENTED_STEPS = 6;

function hydrateFromWorkspace(w: WorkspaceAdminDto) {
  const title = w.titlesByLocale?.uk || w.titlesByLocale?.en || "";
  return {
    rawLabel: w.hostLabel ?? "",
    displayName: title,
    tagline: w.taglineByLocale?.uk || w.taglineByLocale?.en || "",
    about: w.aboutByLocale?.uk || w.aboutByLocale?.en || "",
    logoUrl: w.logoAssetPath ?? "",
    heroUrl: w.heroAssetPath ?? "",
    accent: w.accentColorHex || "#c9a27a",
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
  const router = useRouter();
  const { locale } = useAppLocale();
  const lang = clampOnboardingLocale(locale);
  const copy = onboardingStrings(lang);

  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(1);
  const [workspace, setWorkspace] = useState<WorkspaceAdminDto | null>(null);
  const [rawLabel, setRawLabel] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [tagline, setTagline] = useState("");
  const [about, setAbout] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [heroUrl, setHeroUrl] = useState("");
  const [accent, setAccent] = useState("#c9a27a");
  const [treatments, setTreatments] = useState<OnboardingTreatmentDraft[]>([]);
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [instagram, setInstagram] = useState("");
  const [hours, setHours] = useState<WeeklyHourBlock[]>(() => defaultWeeklyHours());
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [remoteAvailability, setRemoteAvailability] = useState<{
    label: string;
    dto: HostLabelAvailabilityDto;
  } | null>(null);
  const [fetchErrorLabel, setFetchErrorLabel] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  const sanitized = sanitizeHostLabel(rawLabel);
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

  function applyWorkspace(w: WorkspaceAdminDto) {
    setWorkspace(w);
    const fields = hydrateFromWorkspace(w);
    setRawLabel(fields.rawLabel);
    setDisplayName(fields.displayName);
    setTagline(fields.tagline);
    setAbout(fields.about);
    setLogoUrl(fields.logoUrl);
    setHeroUrl(fields.heroUrl);
    setAccent(fields.accent);
    setPhone(w.phoneE164 ?? "");
    setCity(w.city ?? "");
    setInstagram(w.instagramHandle ?? "");
    setHours(w.weeklyHours?.length ? normalizeWeeklyHours(w.weeklyHours) : defaultWeeklyHours());
  }

  useEffect(() => {
    let cancelled = false;
    const token = getBearerToken();
    if (!token) {
      router.replace("/auth/register?next=/onboarding");
      return;
    }
    const stored = readOnboardingUiStep();
    const workspaceId = readWorkspaceIdFromToken(token);
    const finish = (w: WorkspaceAdminDto | null, drafts?: OnboardingTreatmentDraft[]) => {
      if (cancelled) return;
      if (w) applyWorkspace(w);
      if (drafts) setTreatments(drafts);
      setStep(initialOnboardingStep(workspaceId, stored));
      setReady(true);
    };
    if (!workspaceId) {
      void Promise.resolve().then(() => finish(null));
      return () => {
        cancelled = true;
      };
    }
    fetchAdminWorkspace(workspaceId)
      .then(async (w) => {
        if (shouldRedirectPublishedOnboarding(w)) {
          if (!cancelled) router.replace("/admin/calendar");
          return;
        }
        let drafts: OnboardingTreatmentDraft[] = [];
        try {
          drafts = draftsFromAdminTreatments(await fetchAdminTreatments(w.id));
        } catch {
          drafts = [];
        }
        finish(w, drafts);
      })
      .catch(() => finish(null));
    return () => {
      cancelled = true;
    };
  }, [router]);

  useEffect(() => {
    if (!ready) return;
    writeOnboardingUiStep(step);
  }, [ready, step]);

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
        go(2);
        return;
      }
      if (!valid || !availability?.available) return;
      setPending(true);
      try {
        const created = await createOnboardingWorkspace(sanitized);
        if (created.accessToken) applyAuthSessionForToken(created.accessToken);
        applyWorkspace(created.workspace);
        go(2);
      } catch (err) {
        if (isWorkspaceAlreadyExistsError(err)) {
          const id = readWorkspaceIdFromToken(getBearerToken());
          if (id) {
            try {
              const existing = await fetchAdminWorkspace(id);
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
        const name = displayName.trim();
        const patched = await patchAdminWorkspace(workspace.id, {
          titlesByLocale: { uk: name, en: name },
          taglineByLocale: { uk: tagline.trim(), en: tagline.trim() },
          aboutByLocale: { uk: about.trim(), en: about.trim() },
        });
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
      setPending(true);
      try {
        const patched = await patchAdminWorkspace(workspace.id, {
          logoAssetPath: logoUrl.trim(),
          heroAssetPath: heroUrl.trim(),
          accentColorHex: accent,
        });
        applyWorkspace(patched);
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
      const complete = treatments.filter(isCompleteOnboardingTreatment);
      if (complete.length < 1) {
        setError(copy.servicesRequired);
        return;
      }
      setPending(true);
      try {
        const saved = await putOnboardingTreatments(workspace.id, toOnboardingTreatments(complete));
        setTreatments(draftsFromAdminTreatments(saved));
        go(5);
      } catch (err) {
        setError(errorText(err, copy.saveFailed));
      } finally {
        setPending(false);
      }
      return;
    }
    if (step === 5) {
      if (!workspace) {
        go(1);
        return;
      }
      setPending(true);
      try {
        const patched = await patchAdminWorkspace(workspace.id, {
          phoneE164: phone.trim(),
          city: city.trim(),
          instagramHandle: instagram.trim().replace(/^@/, ""),
          weeklyHours: normalizeWeeklyHours(hours),
        });
        applyWorkspace(patched);
        go(6);
      } catch (err) {
        setError(errorText(err, copy.saveFailed));
      } finally {
        setPending(false);
      }
      return;
    }
    if (step === 6) {
      if (!workspace) {
        go(1);
        return;
      }
      setPending(true);
      try {
        const published = await publishOnboardingWorkspace(workspace.id);
        window.location.assign(
          publishedStorefrontUrl(published.hostLabel, window.location.hostname, window.location.port),
        );
      } catch (err) {
        setError(errorText(err, copy.publishFailed));
        setPending(false);
      }
      return;
    }
    if (step < TOTAL_STEPS) go(step + 1);
  }

  const hasService = treatments.some(isCompleteOnboardingTreatment);
  const nextDisabled =
    pending ||
    (step === 1 && !workspace && (!valid || checking || fetchFailed || !availability?.available)) ||
    (step === 2 && !displayName.trim()) ||
    (step === 4 && !hasService) ||
    step > IMPLEMENTED_STEPS;

  if (!ready) {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl items-center justify-center px-4">
        <p className="text-sm text-muted-foreground">…</p>
      </main>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col px-4 py-8">
      <header className="flex items-center justify-between gap-4">
        <Link href="/" className="focus-ring inline-flex items-center gap-2 rounded-lg font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-foreground)]">
            <CalendarDays className="size-4" aria-hidden />
          </span>
          {copy.brandLabel}
        </Link>
        <div className="control-pill" role="group" aria-label={lang === "uk" ? "Мова" : "Language"}>
          {(
            [
              { id: "uk" as const, label: "UA" },
              { id: "en" as const, label: "EN" },
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              className="focus-ring cursor-pointer"
              data-active={lang === option.id}
              aria-pressed={lang === option.id}
              onClick={() => {
                if (option.id === lang) return;
                setLocaleCookie(option.id);
                router.refresh();
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </header>

      <ol className="mt-8 grid grid-cols-6 gap-2" aria-label={copy.progressLabel}>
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

      <section className="glass-panel-strong mt-8 flex-1 rounded-[1.75rem] p-8">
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
            onChange={setRawLabel}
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
          <StepVisual
            copy={copy}
            logoUrl={logoUrl}
            heroUrl={heroUrl}
            accent={accent}
            onLogoUrl={setLogoUrl}
            onHeroUrl={setHeroUrl}
            onAccent={setAccent}
          />
        ) : null}
        {step === 4 ? <StepServices copy={copy} treatments={treatments} onChange={setTreatments} /> : null}
        {step === 5 ? (
          <StepContact
            copy={copy}
            phone={phone}
            city={city}
            instagram={instagram}
            hours={hours}
            onPhone={setPhone}
            onCity={setCity}
            onInstagram={setInstagram}
            onHours={setHours}
          />
        ) : null}
        {step === 6 ? (
          <StepPublish
            copy={copy}
            hostLabel={workspace?.hostLabel ?? sanitized}
            displayName={displayName}
            serviceCount={treatments.filter(isCompleteOnboardingTreatment).length}
            city={city}
            phone={phone}
          />
        ) : null}

        {error ? (
          <p className="mt-4 text-sm text-[var(--danger)]" role="alert">
            {error}
          </p>
        ) : null}

        <div className="mt-8 flex items-center justify-between gap-4">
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
            {step === 6 ? copy.publish : copy.next}
            {step === 6 ? null : <ArrowRight className="size-4" aria-hidden />}
          </button>
        </div>
      </section>
    </div>
  );
}
