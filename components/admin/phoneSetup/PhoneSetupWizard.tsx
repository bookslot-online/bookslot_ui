"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { navigateDocument } from "@/lib/admin/adminDocumentNav";
import { useMemo, useState, useSyncExternalStore } from "react";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { currentAdminWorkspaceId } from "@/lib/auth/currentWorkspace";
import {
  defaultPhoneSetupPlatform,
  initialPhoneSetupView,
  isPhoneSetupComplete,
  phoneSetupAllowKind,
  phoneSetupDonePath,
  phoneSetupExitPath,
  phoneSetupInstallSteps,
  phoneSetupSurface,
  writePhoneSetupSkipped,
  type PhoneSetupPlatform,
  type PhoneSetupView,
} from "@/lib/bookslot/phoneSetup";
import { phoneSetupStepCopy } from "@/lib/bookslot/phoneSetupCopy";
import { phoneSetupHelpSearchUrl } from "@/lib/bookslot/phoneSetupHelp";
import {
  isStandaloneDisplay,
  readNotificationPermission,
  shouldTreatPushAsEnabled,
  type PushPermissionState,
} from "@/lib/bookslot/webPush";
import { ensureAdminPushSubscription } from "@/lib/bookslot/webPushClient";
import { useHydrated } from "@/lib/hydration/useHydrated";
import { phoneSetupStrings } from "@/lib/i18n/phone-setup-strings";
import { PhoneSetupArt } from "./PhoneSetupArt";

function subscribeAuthStore(onStoreChange: () => void) {
  window.addEventListener("auth:changed", onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener("auth:changed", onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function currentPermission(): PushPermissionState {
  return readNotificationPermission();
}

function resolveView(input: {
  surface: ReturnType<typeof phoneSetupSurface>;
  permission: PushPermissionState;
  platformOverride: PhoneSetupPlatform | null;
  stepIndex: number | null;
  standalone: boolean;
}): PhoneSetupView {
  const setupComplete = isPhoneSetupComplete({
    standalone: input.standalone,
    permission: input.permission,
  });
  const initial = initialPhoneSetupView({
    surface: input.surface,
    platformOverride: input.platformOverride,
    setupComplete,
    permission: input.permission,
  });
  const platform =
    input.platformOverride ??
    (initial.kind === "step" ? initial.platform : defaultPhoneSetupPlatform(input.surface));
  if (setupComplete || input.stepIndex == null || !platform) return initial;
  if (initial.kind === "step" && initial.step === "allow") {
    if (input.stepIndex >= initial.total) return { kind: "done" };
    return { kind: "step", platform, step: "allow", index: 0, total: 1 };
  }
  const steps = phoneSetupInstallSteps(platform);
  if (input.stepIndex >= steps.length) return { kind: "done" };
  const index = Math.max(0, input.stepIndex);
  return { kind: "step", platform, step: steps[index], index, total: steps.length };
}

export function PhoneSetupWizard() {
  const search = useSearchParams();
  const { locale } = useAppLocale();
  const copy = phoneSetupStrings(locale);
  const hydrated = useHydrated();
  const workspaceId = useSyncExternalStore(subscribeAuthStore, currentAdminWorkspaceId, () => "");
  const livePermission = useSyncExternalStore(subscribeAuthStore, currentPermission, () => "unsupported" as const);

  const [platformOverride, setPlatformOverride] = useState<PhoneSetupPlatform | null>(null);
  const [stepIndex, setStepIndex] = useState<number | null>(null);
  const [permissionOverride, setPermissionOverride] = useState<PushPermissionState | null>(null);
  const [pending, setPending] = useState(false);

  const standalone = hydrated ? isStandaloneDisplay() : false;
  const surface = hydrated
    ? phoneSetupSurface({
        userAgent: navigator.userAgent,
        maxTouchPoints: navigator.maxTouchPoints,
        standalone,
      })
    : "desktop";
  const permission = permissionOverride ?? (hydrated ? livePermission : "default");

  const view = useMemo(
    () =>
      hydrated
        ? resolveView({ surface, permission, platformOverride, stepIndex, standalone })
        : ({ kind: "pick" } satisfies PhoneSetupView),
    [hydrated, surface, permission, platformOverride, stepIndex, standalone],
  );

  const allowKind = phoneSetupAllowKind({ surface, permission });
  const screen = phoneSetupStepCopy(copy, view, allowKind);
  const currentPlatform =
    view.kind === "step"
      ? view.platform
      : (platformOverride ?? defaultPhoneSetupPlatform(surface));
  const helpPlatform: PhoneSetupPlatform = view.kind === "step" ? view.platform : currentPlatform ?? "ios";
  const showSafariBanner =
    currentPlatform === "ios" &&
    ((view.kind === "step" && view.step !== "allow") || view.kind === "wrong-browser");
  const showHelp = view.kind === "step" || view.kind === "wrong-browser";
  const screenshotArt =
    screen.art === "ios-share" ||
    screen.art === "ios-see-more" ||
    screen.art === "ios-home-screen" ||
    screen.art === "ios-add";
  const switchTo: PhoneSetupPlatform | null =
    view.kind === "pick" || view.kind === "done" || !currentPlatform
      ? null
      : currentPlatform === "ios"
        ? "android"
        : "ios";
  const progressTotal =
    view.kind === "step"
      ? view.total
      : view.kind === "done" && currentPlatform
        ? phoneSetupInstallSteps(currentPlatform).length
        : 0;
  const progressFilled = view.kind === "done" ? progressTotal : view.kind === "step" ? view.index + 1 : 0;

  function exit() {
    writePhoneSetupSkipped(window.localStorage, true);
    navigateDocument(phoneSetupExitPath(search.toString()), "replace");
  }

  function openCalendar() {
    writePhoneSetupSkipped(window.localStorage, true);
    navigateDocument(phoneSetupDonePath(), "replace");
  }

  function pick(platform: PhoneSetupPlatform) {
    setPlatformOverride(platform);
    setStepIndex(null);
  }

  function switchPlatform(platform: PhoneSetupPlatform) {
    setPlatformOverride(platform);
    setStepIndex(0);
  }

  function onBack() {
    if (view.kind !== "step") return;
    if (view.index > 0) {
      setStepIndex(view.index - 1);
      return;
    }
    setPlatformOverride(null);
    setStepIndex(null);
  }

  async function onNext() {
    if (view.kind !== "step") return;
    if (view.step !== "allow") {
      setStepIndex(view.index + 1);
      return;
    }
    if (allowKind !== "os-prompt") {
      setStepIndex(view.index + 1);
      return;
    }
    setPending(true);
    try {
      const ok = await ensureAdminPushSubscription(workspaceId, { requestPermission: true });
      const nextPermission = readNotificationPermission();
      setPermissionOverride(nextPermission);
      if (shouldTreatPushAsEnabled(nextPermission, ok)) {
        setStepIndex(view.index + 1);
      }
    } finally {
      setPending(false);
    }
  }

  const primaryLabel =
    view.kind === "step" && view.step === "confirm-add"
      ? copy.finishCta
      : view.kind === "step" && view.step === "allow" && allowKind === "os-prompt"
        ? copy.stepAllowCta
        : copy.next;

  return (
    <section className="glass-panel-strong mx-auto max-w-lg overflow-hidden rounded-[1.75rem] p-6 md:p-9">
      {showSafariBanner ? (
        <p className="mb-6 rounded-2xl border border-[color-mix(in_srgb,var(--accent)_28%,var(--surface-border))] bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] px-4 py-3 text-sm leading-relaxed">
          {copy.safariBanner}
        </p>
      ) : null}

      <header className="flex items-center justify-between gap-4">
        <h1 className="min-w-0 text-xl font-semibold tracking-tight md:text-2xl">{copy.title}</h1>
        <button type="button" className="btn-chip focus-ring shrink-0" onClick={exit}>
          {copy.later}
        </button>
      </header>

      {hydrated ? (
        <>
          {progressTotal > 0 ? (
            <ol className="mt-6 flex gap-1.5" aria-hidden>
              {Array.from({ length: progressTotal }, (_, i) => (
                <li
                  key={i}
                  className={`h-1 flex-1 rounded-full ${i < progressFilled ? "onboarding-step-dot-active" : "onboarding-step-dot"}`}
                />
              ))}
            </ol>
          ) : null}

          <h2 className="mt-6 text-xl font-semibold tracking-tight">{screen.title}</h2>
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-foreground/80">{screen.body}</p>
          {screen.action ? (
            <p className="mt-3 text-[0.9375rem] font-medium leading-relaxed">{screen.action}</p>
          ) : null}
          {screen.note ? (
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{screen.note}</p>
          ) : null}
          {surface === "desktop" && view.kind === "step" ? (
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{copy.desktopHint}</p>
          ) : null}

          <div
            className={
              screenshotArt
                ? "mt-6"
                : screen.art === "icon"
                  ? "phone-setup-art phone-setup-art-done mt-6"
                  : "phone-setup-art mt-6 py-7"
            }
          >
            <PhoneSetupArt
              id={screen.art}
              locale={locale}
              doneNotifyTitle={copy.doneArtNotifyTitle}
              doneNotifyDetail={copy.doneArtNotifyDetail}
            />
          </div>

          {view.kind === "pick" ? (
            <div className="mt-8 flex flex-col gap-3">
              <button
                type="button"
                className="btn-primary focus-ring min-h-16 w-full"
                onClick={() => pick("ios")}
              >
                {copy.pickIphone}
              </button>
              <button
                type="button"
                className="btn-primary focus-ring min-h-16 w-full"
                onClick={() => pick("android")}
              >
                {copy.pickAndroid}
              </button>
            </div>
          ) : null}

          {view.kind === "step" ? (
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                className="btn-secondary focus-ring min-h-11 w-full sm:w-auto"
                onClick={onBack}
                disabled={pending}
              >
                <ArrowLeft className="size-4" aria-hidden />
                {copy.back}
              </button>
              <button
                type="button"
                className="btn-primary focus-ring min-h-11 w-full sm:flex-1"
                onClick={() => void onNext()}
                disabled={pending}
              >
                {primaryLabel}
                <ArrowRight className="size-4" aria-hidden />
              </button>
            </div>
          ) : null}

          {showHelp ? (
            <a
              className={`btn-secondary focus-ring min-h-11 w-full ${view.kind === "step" ? "mt-3" : "mt-8"}`}
              href={phoneSetupHelpSearchUrl({ platform: helpPlatform, locale })}
              target="_blank"
              rel="noopener noreferrer"
            >
              {copy.helpCta}
            </a>
          ) : null}

          {view.kind === "done" ? (
            <button type="button" className="btn-primary focus-ring mt-8 min-h-11 w-full" onClick={openCalendar}>
              {copy.doneCta}
              <ArrowRight className="size-4" aria-hidden />
            </button>
          ) : null}

          {switchTo ? (
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                className="phone-setup-switch focus-ring"
                onClick={() => switchPlatform(switchTo)}
              >
                {switchTo === "ios" ? copy.switchToIphone : copy.switchToAndroid}
                <ArrowRight className="size-3.5" aria-hidden />
              </button>
            </div>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
