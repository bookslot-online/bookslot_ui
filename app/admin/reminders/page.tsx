"use client";

import { MockNotifyButton } from "@/components/admin/MockNotifyButton";
import { NotificationLog } from "@/components/admin/NotificationLog";
import { useWorkspacePrefs } from "@/lib/admin/useWorkspacePrefs";

export default function RemindersPage() {
  const { patch, prefs } = useWorkspacePrefs();
  const hours = prefs.reminderHoursBefore ?? 24;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Připomínky</h1>
      <label className="block text-sm">
        Hodiny před termínem
        <input
          type="number"
          className="mt-1 w-32 rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
          key={hours}
          defaultValue={hours}
          onBlur={(e) => patch({ reminderHoursBefore: Number(e.target.value) || 24 })}
        />
      </label>
      <MockNotifyButton channel="sms" message={`Připomínka T-${hours}h`} />
      <NotificationLog />
    </div>
  );
}