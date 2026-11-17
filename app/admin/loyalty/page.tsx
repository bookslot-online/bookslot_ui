"use client";

import { useWorkspacePrefs } from "@/lib/admin/useWorkspacePrefs";

export default function LoyaltyPage() {
  const { prefs, patch } = useWorkspacePrefs();
  const points = prefs.pointsPerVisit ?? 10;

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-semibold">Věrnostní program</h1>
      <div className="glass-panel rounded-2xl p-6 text-sm">
        <label className="block">
          Body za návštěvu
          <input
            type="number"
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={points}
            onChange={(e) => patch({ pointsPerVisit: Number(e.target.value) || 0 })}
          />
        </label>
      </div>
    </div>
  );
}