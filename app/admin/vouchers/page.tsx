"use client";

import { useWorkspacePrefs } from "@/lib/admin/useWorkspacePrefs";

export default function VouchersPage() {
  const { prefs, patch } = useWorkspacePrefs();
  const vouchers = prefs.vouchers ?? [];

  function addVoucher() {
    const code = `SLEVA${Math.floor(Math.random() * 900 + 100)}`;
    patch({
      vouchers: [...vouchers, { id: crypto.randomUUID(), code, amountCzk: 500, active: true }],
    });
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Dárkové poukazy</h1>
      <button type="button" onClick={addVoucher} className="rounded-full bg-[var(--accent)] px-5 py-2 text-sm text-[var(--accent-foreground)]">
        Vystavit poukaz (mock)
      </button>
      <ul className="space-y-2">
        {vouchers.map((v) => (
          <li key={v.id} className="glass-panel flex justify-between rounded-xl px-4 py-3 text-sm">
            <span className="font-mono">{v.code}</span>
            <span>
              {v.amountCzk} Kč {v.active ? "" : "(neaktivní)"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}