"use client";

import { useWorkspacePrefs } from "@/lib/admin/useWorkspacePrefs";

export default function NoShowPage() {
  const { prefs, patch } = useWorkspacePrefs();
  const fee = prefs.noShowFeePercent ?? 50;

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-semibold">No-show ochrana</h1>
      <div className="glass-panel rounded-2xl p-6 text-sm">
        <label className="block">
          Poplatek při no-show (% ceny služby, mock)
          <input
            type="number"
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={fee}
            onChange={(e) => patch({ noShowFeePercent: Number(e.target.value) || 0 })}
          />
        </label>
        <p className="mt-3 text-xs text-foreground/60">Účtování přes Stripe checkout není v MVP.</p>
      </div>
    </div>
  );
}