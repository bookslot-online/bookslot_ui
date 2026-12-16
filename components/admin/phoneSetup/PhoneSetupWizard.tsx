"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { currentAdminWorkspaceId } from "@/lib/auth/currentWorkspace";
import {
  defaultPhoneSetupPlatform,
  initialPhoneSetupView,
  isPhoneSetupComplete,
  phoneSetupAllowKind,
  phoneSetupExitPath,
  phoneSetupInstallSteps,
  phoneSetupSurface,
  writePhoneSetupSkipped,
  type PhoneSetupPlatform,
  type PhoneSetupView,
} from "@/lib/bookslot/phoneSetup";
import { phoneSetupStepCopy } from "@/lib/bookslot/phoneSetupCopy";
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
  const steps = phoneSetupInstallSteps(platform);
  if (input.stepIndex >= steps.length) return { kind: "done" };
  const index = Math.max(0, input.stepIndex);
  return { kind: "step", platform, step: steps[index], index, total: steps.length };
}

export function PhoneSetupWizard() {
  const router = useRouter();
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
  const switchTo: PhoneSetupPlatform | null =
    view.kind === "pick" || view.kind === "done" || !currentPlatform
      ? null
      : currentPlatform === "ios"
        ? "android"
        : "ios";

  function exit() {
    writePhoneSetupSkipped(window.localStorage, true);
    router.replace(phoneSetupExitPath(search.toString()));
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

  const primaryAllowLabel = view.kind === "step" && view.step === "allow" && allowKind === "os-prompt"
    ? copy.stepAllowCta
    : copy.next;

  return (
    <section className="glass-panel-strong mx-auto max-w-lg rounded-[1.75rem] p-8 md:p-10">
      <header className="flex items-start justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">{copy.title}</h1>
        <button type="button" className="btn-ghost focus-ring min-h-11 shrink-0" onClick={exit}>
          {copy.later}
        </button>
      </header>

      {hydrated ? (
        <>
          <div className="mt-6 text-[var(--accent)]">
            <PhoneSetupArt id={screen.art} />
          </div>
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
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                className="btn-ghost focus-ring min-h-11 w-full sm:w-auto"
                onClick={onBack}
                disabled={pending}
              >
                {copy.back}
              </button>
              <button
                type="button"
                className="btn-primary focus-ring min-h-11 w-full sm:flex-1"
                onClick={() => void onNext()}
                disabled={pending}
              >
                {primaryAllowLabel}
              </button>
            </div>
          ) : null}

          {view.kind === "done" ? (
            <button type="button" className="btn-primary focus-ring mt-8 min-h-11 w-full" onClick={exit}>
              {copy.doneCta}
            </button>
          ) : null}

          {switchTo ? (
            <button
              type="button"
              className="btn-ghost focus-ring mt-6 min-h-11 w-full text-sm"
              onClick={() => switchPlatform(switchTo)}
            >
              {switchTo === "ios" ? copy.switchToIphone : copy.switchToAndroid}
            </button>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
