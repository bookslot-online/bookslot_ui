"use client";

import { useWorkspacePrefs } from "@/lib/admin/useWorkspacePrefs";

export function NotificationLog() {
  const { prefs } = useWorkspacePrefs();
  const log = prefs.notificationLog ?? [];
  if (log.length === 0) {
    return <p className="text-sm text-foreground/60">Zatím žádné mock odeslání.</p>;
  }
  return (
    <ul className="max-h-48 space-y-1 overflow-y-auto text-xs">
      {[...log].reverse().map((e) => (
        <li key={e.id} className="rounded-lg bg-foreground/5 px-2 py-1">
          <span className="text-foreground/50">{new Date(e.at).toLocaleString("cs-CZ")}</span> [{e.channel}]{" "}
          {e.message}
        </li>
      ))}
    </ul>
  );
}