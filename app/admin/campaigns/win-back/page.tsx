"use client";

import { MockNotifyButton } from "@/components/admin/MockNotifyButton";
import { NotificationLog } from "@/components/admin/NotificationLog";
import { useWorkspacePrefs } from "@/lib/admin/useWorkspacePrefs";
import { useAdminPatrons } from "@/lib/bookslot/hooks/useAdminPatrons";

export default function WinBackCampaignPage() {
  const { workspaceId, prefs, patch } = useWorkspacePrefs();
  const days = prefs.winBackDays ?? 60;
  const patronsQuery = useAdminPatrons(workspaceId);
  const audience = patronsQuery.data?.length ?? 0;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Win-back kampaň</h1>
      <div className="glass-panel space-y-3 rounded-2xl p-5 text-sm">
        <label className="block">
          Dní bez návštěvy
          <input
            type="number"
            className="mt-1 w-32 rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={days}
            onChange={(e) => patch({ winBackDays: Number(e.target.value) || 30 })}
          />
        </label>
        <p>
          Preview audience: <strong>{audience}</strong> klientů v CRM (filtr last visit — backend ve fázi 2).
        </p>
        <MockNotifyButton channel="email" message={`Win-back po ${days} dnech`} />
      </div>
      <NotificationLog />
    </div>
  );
}