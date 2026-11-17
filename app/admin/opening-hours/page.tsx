"use client";

import { useEffect, useState } from "react";
import { currentAdminWorkspaceId } from "@/lib/auth/jwtWorkspace";
import { fetchAdminWorkspace, patchAdminWorkspace } from "@/lib/bookslot/workspaceAdminApi";
import type { WeeklyHourBlock } from "@/lib/bookslot/types";
import { normalizeWeeklyHours } from "@/lib/bookslot/weeklyHours";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { adminNav } from "@/lib/i18n/adminNav";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

export default function AdminOpeningHoursPage() {
  const workspaceId = currentAdminWorkspaceId();
  const { locale } = useAppLocale();
  const t = useBookslotTranslation();
  const title = adminNav(locale).find((item) => item.href === "/admin/opening-hours")?.label ?? t.admin.openingHours;
  const [hours, setHours] = useState<WeeklyHourBlock[]>(() => normalizeWeeklyHours());
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchAdminWorkspace(workspaceId)
      .then((w) => setHours(normalizeWeeklyHours(w.weeklyHours)))
      .catch((e: Error) => setError(e.message));
  }, [workspaceId]);

  function updateDay(index: number, patch: Partial<WeeklyHourBlock>) {
    setHours((prev) => prev.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setSaved(false);
    setError(null);
    try {
      await patchAdminWorkspace(workspaceId, { weeklyHours: hours });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "save_failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold">{title}</h1>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {saved && <p className="text-sm text-emerald-600">{t.admin.saved}</p>}
      <form onSubmit={(ev) => void save(ev)} className="glass-panel space-y-4 rounded-2xl p-6">
        {hours.map((row, index) => {
          const dayName = t.admin.weekdays[index];
          const summary = row.closed
            ? `${dayName}: ${t.admin.hourLineClosed}`
            : row.opensAt && row.closesAt
              ? `${dayName}: ${row.opensAt}–${row.closesAt}`
              : `${dayName}: —`;
          return (
            <div key={row.dayOfWeek} className="grid gap-2 border-b border-[var(--surface-border)] pb-4 sm:grid-cols-4">
              <p className="text-sm font-medium sm:col-span-4">{dayName}</p>
              <label className="flex items-center gap-2 text-sm sm:col-span-4">
                <input
                  type="checkbox"
                  checked={Boolean(row.closed)}
                  onChange={(e) => updateDay(index, { closed: e.target.checked })}
                />
                {t.admin.closed}
              </label>
              {!row.closed && (
                <>
                  <label className="text-xs">
                    {t.admin.from}
                    <input
                      type="time"
                      className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-2 py-1"
                      value={row.opensAt ?? ""}
                      onChange={(e) => updateDay(index, { opensAt: e.target.value })}
                    />
                  </label>
                  <label className="text-xs">
                    {t.admin.to}
                    <input
                      type="time"
                      className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-2 py-1"
                      value={row.closesAt ?? ""}
                      onChange={(e) => updateDay(index, { closesAt: e.target.value })}
                    />
                  </label>
                </>
              )}
              <p className="text-xs text-foreground/60 sm:col-span-2">{summary}</p>
            </div>
          );
        })}
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-[var(--accent,#c9a27a)] px-6 py-2.5 text-sm font-medium text-white disabled:opacity-50"
        >
          {pending ? "…" : t.admin.saveHours}
        </button>
      </form>
    </div>
  );
}
