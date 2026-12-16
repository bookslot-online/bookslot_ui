"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { currentAdminWorkspaceId } from "@/lib/auth/currentWorkspace";
import { phoneSetupGuideHref } from "@/lib/bookslot/phoneSetup";
import { ensureAdminPushSubscription } from "@/lib/bookslot/webPushClient";
import {
  pushPromptSurface,
  readNotificationPermission,
  readPushPromptLater,
  shouldRegisterPushServiceWorker,
  shouldShowPushPrompt,
  shouldTreatPushAsEnabled,
  webPushRuntimeKind,
  writePushPromptLater,
  type WebPushRuntimeKind,
} from "@/lib/bookslot/webPush";
import { phoneSetupStrings } from "@/lib/i18n/phone-setup-strings";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";
import type { BookslotAccountTranslations } from "@/lib/i18n/bookslotTranslations";

const ENABLED_DISMISS_MS = 1600;

function subscribeAuthStore(onStoreChange: () => void) {
  window.addEventListener("auth:changed", onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener("auth:changed", onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function promptCopy(
  account: BookslotAccountTranslations,
  runtimeKind: WebPushRuntimeKind,
  subscribeFailed: boolean,
) {
  const ua = typeof navigator === "undefined" ? "" : navigator.userAgent;
  const surface = pushPromptSurface(runtimeKind, { subscribeFailed, userAgent: ua });
  if (surface === "failed") {
    return {
      title: account.pushEnableTitle,
      body: account.pushEnableFailed,
      showAllow: true,
      instruction: null as string | null,
    };
  }
  if (surface === "ios-home-screen") {
    return {
      title: account.pushIosHomeScreenTitle,
      body: account.pushIosHomeScreenBody,
      showAllow: false,
      instruction: account.pushIosHomeScreenAction,
    };
  }
  if (surface === "duckduckgo") {
    return {
      title: account.pushBrowserBlockedTitle,
      body: account.pushDuckDuckGoBody,
      showAllow: false,
      instruction: null,
    };
  }
  if (surface === "browser-blocked") {
    return {
      title: account.pushBrowserBlockedTitle,
      body: account.pushBrowserBlockedBody,
      showAllow: false,
      instruction: null,
    };
  }
  return {
    title: account.pushEnableTitle,
    body: account.pushEnableBody,
    showAllow: true,
    instruction: null,
  };
}

export function PushEnableStrip() {
  const t = useBookslotTranslation();
  const { locale } = useAppLocale();
  const pathname = usePathname();
  const workspaceId = useSyncExternalStore(subscribeAuthStore, currentAdminWorkspaceId, () => "");
  const [phase, setPhase] = useState<"hidden" | "prompt" | "enabled">("hidden");
  const [pending, setPending] = useState(false);
  const [subscribeFailed, setSubscribeFailed] = useState(false);
  const [runtimeKind, setRuntimeKind] = useState<WebPushRuntimeKind>("supported");
  const permission = useSyncExternalStore(
    subscribeAuthStore,
    readNotificationPermission,
    () => "unsupported" as const,
  );

  useEffect(() => {
    if (!shouldRegisterPushServiceWorker(pathname)) return;
    setPhase("hidden");
    if (!workspaceId) return;
    const later = readPushPromptLater();
    const permission = readNotificationPermission();
    const kind = webPushRuntimeKind();
    setRuntimeKind(kind);
    let cancelled = false;
    void (async () => {
      if (permission === "granted") {
        const ok = await ensureAdminPushSubscription(workspaceId);
        if (cancelled) return;
        setPhase(
          shouldShowPushPrompt({
            permission,
            dismissedThisSession: later,
            subscribed: ok,
            runtimeKind: kind,
          })
            ? "prompt"
            : "hidden",
        );
        return;
      }
      if (cancelled) return;
      setPhase(
        shouldShowPushPrompt({
          permission,
          dismissedThisSession: later,
          subscribed: false,
          runtimeKind: kind,
        })
          ? "prompt"
          : "hidden",
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname, workspaceId, permission]);

  useEffect(() => {
    if (phase !== "enabled") return;
    const timer = window.setTimeout(() => setPhase("hidden"), ENABLED_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  async function onAllow() {
    if (runtimeKind !== "supported") return;
    setPending(true);
    setSubscribeFailed(false);
    try {
      const ok = await ensureAdminPushSubscription(workspaceId, { requestPermission: true });
      const permission = readNotificationPermission();
      if (shouldTreatPushAsEnabled(permission, ok)) {
        setPhase("enabled");
      } else if (permission === "denied") {
        setPhase("hidden");
      } else {
        setSubscribeFailed(true);
      }
    } finally {
      setPending(false);
    }
  }

  function onLater() {
    writePushPromptLater(true);
    setPhase("hidden");
  }

  if (phase === "hidden") return null;

  if (phase === "enabled") {
    return <p className="text-sm text-muted-foreground">{t.account.pushEnabled}</p>;
  }

  const copy = promptCopy(t.account, runtimeKind, subscribeFailed);

  return (
    <div className="glass-panel mb-4 flex flex-col gap-3 rounded-xl px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-semibold tracking-tight">{copy.title}</p>
        <p className="text-sm text-muted-foreground">{copy.body}</p>
        {copy.instruction ? (
          <p className="text-sm font-medium tracking-tight">{copy.instruction}</p>
        ) : null}
        <Link
          href={phoneSetupGuideHref()}
          className="text-sm font-medium text-[var(--accent)] underline-offset-4 hover:underline"
        >
          {phoneSetupStrings(locale).stripShowSteps}
        </Link>
      </div>
      <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
        {copy.showAllow ? (
          <button
            type="button"
            className="btn-primary focus-ring min-h-11 w-full sm:w-auto"
            disabled={pending}
            onClick={() => void onAllow()}
          >
            {t.account.pushEnableAllow}
          </button>
        ) : null}
        <button
          type="button"
          className="btn-ghost focus-ring min-h-11 w-full sm:w-auto"
          disabled={pending}
          onClick={onLater}
        >
          {t.account.pushEnableLater}
        </button>
      </div>
    </div>
  );
}
