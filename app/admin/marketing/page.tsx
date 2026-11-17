"use client";

import { useWorkspacePrefs } from "@/lib/admin/useWorkspacePrefs";

export default function MarketingOverviewPage() {
  const { prefs } = useWorkspacePrefs();
  const hot = prefs.hotSlots?.length ?? 0;
  const vouchers = prefs.vouchers?.filter((v) => v.active).length ?? 0;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Kampaně — přehled</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-xs uppercase text-foreground/50">Hot slots</p>
          <p className="text-2xl font-semibold">{hot}</p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-xs uppercase text-foreground/50">Aktivní vouchery</p>
          <p className="text-2xl font-semibold">{vouchers}</p>
        </div>
      </div>
      <p className="text-sm text-foreground/70">Win-back: {prefs.winBackDays ?? 60} dní · viz Win-back modul.</p>
    </div>
  );
}