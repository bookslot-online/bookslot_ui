"use client";

import { CheckboxField } from "@/components/ui/Checkbox";
import { useWorkspacePrefs } from "@/lib/admin/useWorkspacePrefs";

export default function BookingSettingsPage() {
  const { prefs, patch } = useWorkspacePrefs();
  const lead = prefs.bookingLeadDays ?? 14;
  const allowCancel = prefs.allowGuestCancel ?? true;

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <h1 className="text-2xl font-semibold">Nastavení rezervací</h1>
      <div className="glass-panel space-y-4 rounded-2xl p-6 text-sm">
        <label className="block">
          Rezervace dopředu (dny)
          <input
            type="number"
            min={1}
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={lead}
            onChange={(e) => patch({ bookingLeadDays: Number(e.target.value) || 1 })}
          />
        </label>
        <CheckboxField
          checked={allowCancel}
          onChange={(e) => patch({ allowGuestCancel: e.target.checked })}
          label="Host může zrušit online (UI brzy)"
        />
        <p className="text-xs text-muted-foreground">Uloženo v Mongo (`bookslot_workspace_settings`).</p>
      </div>
    </div>
  );
}