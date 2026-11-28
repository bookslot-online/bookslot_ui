"use client";

import { useEffect, useState } from "react";
import { currentAdminWorkspaceId } from "@/lib/auth/currentWorkspace";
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

  function copyWeekdays() {
    const source = hours[0];
    if (!source) return;
    setHours((prev) =>
      prev.map((row, i) => (i >= 1 && i <= 4 ? { ...row, closed: source.closed, opensAt: source.opensAt, closesAt: source.closesAt } : row)),
    );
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
    <div className="mx-auto max-w-3xl space-y-4 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{title}</h1>
        <button type="button" className="btn-ghost text-sm" onClick={copyWeekdays}>
          {t.admin.copyWeekdays}
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {saved && <p className="text-sm text-emerald-600">{t.admin.saved}</p>}
      <form
        id="opening-hours"
        onSubmit={(ev) => void save(ev)}
        className="glass-panel scroll-mt-28 overflow-visible space-y-2 rounded-[1.75rem] p-4 md:p-6"
      >
        {hours.map((row, index) => {
          const dayName = t.admin.weekdays[index];
          return (
            <div key={row.dayOfWeek} className="grid grid-cols-[7rem_auto_1fr_1fr] items-center gap-3 py-2">
              <p className="text-sm font-medium">{dayName}</p>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={Boolean(row.closed)}
                  onChange={(e) => updateDay(index, { closed: e.target.checked })}
                />
                {t.admin.closed}
              </label>
              <input
                type="time"
                disabled={Boolean(row.closed)}
                className="field-control py-1 text-sm disabled:opacity-40"
                value={row.opensAt ?? ""}
                onChange={(e) => updateDay(index, { opensAt: e.target.value })}
                aria-label={`${dayName} ${t.admin.from}`}
              />
              <input
                type="time"
                disabled={Boolean(row.closed)}
                className="field-control py-1 text-sm disabled:opacity-40"
                value={row.closesAt ?? ""}
                onChange={(e) => updateDay(index, { closesAt: e.target.value })}
                aria-label={`${dayName} ${t.admin.to}`}
              />
            </div>
          );
        })}
        <div className="sticky bottom-0 pt-4">
          <button type="submit" disabled={pending} className="btn-primary disabled:opacity-50">
            {pending ? "…" : t.admin.saveHours}
          </button>
        </div>
      </form>
    </div>
  );
}
