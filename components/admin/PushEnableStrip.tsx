"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { currentAdminWorkspaceId } from "@/lib/auth/currentWorkspace";
import { ensureAdminPushSubscription } from "@/lib/bookslot/webPushClient";
import {
  readNotificationPermission,
  readPushPromptLater,
  shouldRegisterPushServiceWorker,
  shouldShowPushPrompt,
  shouldTreatPushAsEnabled,
  writePushPromptLater,
} from "@/lib/bookslot/webPush";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

const ENABLED_DISMISS_MS = 1600;

function subscribeAuthStore(onStoreChange: () => void) {
  window.addEventListener("auth:changed", onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener("auth:changed", onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

export function PushEnableStrip() {
  const t = useBookslotTranslation();
  const pathname = usePathname();
  const workspaceId = useSyncExternalStore(subscribeAuthStore, currentAdminWorkspaceId, () => "");
  const [phase, setPhase] = useState<"hidden" | "prompt" | "enabled">("hidden");
  const [pending, setPending] = useState(false);
  const [subscribeFailed, setSubscribeFailed] = useState(false);
  const permission = useSyncExternalStore(
    subscribeAuthStore,
    readNotificationPermission,
    () => "unsupported" as const,
  );
  const unsupported = permission === "unsupported";

  useEffect(() => {
    if (!shouldRegisterPushServiceWorker(pathname)) return;
    setPhase("hidden");
    if (!workspaceId) return;
    const later = readPushPromptLater();
    const permission = readNotificationPermission();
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
        })
          ? "prompt"
          : "hidden",
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname, workspaceId]);

  useEffect(() => {
    if (phase !== "enabled") return;
    const timer = window.setTimeout(() => setPhase("hidden"), ENABLED_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  async function onAllow() {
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

  return (
    <div className="glass-panel mb-4 flex flex-col gap-3 rounded-xl px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-semibold tracking-tight">{t.account.pushEnableTitle}</p>
        <p className="text-sm text-muted-foreground">
          {unsupported
            ? t.account.pushUnsupportedBody
            : subscribeFailed
              ? t.account.pushEnableFailed
              : t.account.pushEnableBody}
        </p>
      </div>
      <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
        {unsupported ? null : (
          <button
            type="button"
            className="btn-primary focus-ring min-h-11 w-full sm:w-auto"
            disabled={pending}
            onClick={() => void onAllow()}
          >
            {t.account.pushEnableAllow}
          </button>
        )}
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
