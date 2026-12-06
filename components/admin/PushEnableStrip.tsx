"use client";

import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { currentAdminWorkspaceId } from "@/lib/auth/currentWorkspace";
import { ensureAdminPushSubscription } from "@/lib/bookslot/webPushClient";
import {
  readNotificationPermission,
  readPushPromptLater,
  shouldRegisterPushServiceWorker,
  shouldShowPushPrompt,
  writePushPromptLater,
} from "@/lib/bookslot/webPush";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

const ENABLED_DISMISS_MS = 1600;

export function PushEnableStrip() {
  const t = useBookslotTranslation();
  const pathname = usePathname();
  const workspaceId = useMemo(() => currentAdminWorkspaceId(), []);
  const [phase, setPhase] = useState<"hidden" | "prompt" | "enabled">("hidden");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!shouldRegisterPushServiceWorker(pathname)) return;
    const permission = readNotificationPermission();
    if (permission === "granted") {
      void ensureAdminPushSubscription(workspaceId);
    }
    if (shouldShowPushPrompt({ permission, dismissedThisSession: readPushPromptLater() })) {
      setPhase("prompt");
    }
  }, [pathname, workspaceId]);

  useEffect(() => {
    if (phase !== "enabled") return;
    const timer = window.setTimeout(() => setPhase("hidden"), ENABLED_DISMISS_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  async function onAllow() {
    setPending(true);
    try {
      const ok = await ensureAdminPushSubscription(workspaceId, { requestPermission: true });
      if (ok) {
        setPhase("enabled");
      } else if (readNotificationPermission() === "denied") {
        setPhase("hidden");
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
    <div className="glass-panel flex flex-col gap-3 rounded-xl px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-semibold tracking-tight">{t.account.pushEnableTitle}</p>
        <p className="text-sm text-muted-foreground">{t.account.pushEnableBody}</p>
      </div>
      <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
        <button
          type="button"
          className="btn-primary focus-ring min-h-11 w-full sm:w-auto"
          disabled={pending}
          onClick={() => void onAllow()}
        >
          {t.account.pushEnableAllow}
        </button>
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
