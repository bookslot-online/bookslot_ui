"use client";

import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { isAuthRedirectError } from "@/lib/api";
import { syncCalendarConnection } from "@/lib/bookslot/calendarConnectionApi";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

export function CalendarSyncButton({
  workspaceId,
  visible,
  onSynced,
}: {
  workspaceId: string;
  visible: boolean;
  onSynced?: () => Promise<void> | void;
}) {
  const t = useBookslotTranslation();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!visible || !workspaceId) return null;

  async function onSync() {
    setPending(true);
    setError(null);
    try {
      await syncCalendarConnection(workspaceId);
      await onSynced?.();
    } catch (e: unknown) {
      if (isAuthRedirectError(e)) return;
      setError(e instanceof Error && e.message ? e.message : t.admin.calendarSyncError);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <button
        type="button"
        className="btn-ghost min-h-11 w-full justify-center sm:w-auto"
        disabled={pending}
        onClick={() => void onSync()}
      >
        <RefreshCw className={`size-4 ${pending ? "animate-spin" : ""}`} strokeWidth={2} aria-hidden />
        <span>{t.admin.calendarSync}</span>
      </button>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
