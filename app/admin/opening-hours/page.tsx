"use client";

import { CheckboxField } from "@/components/ui/Checkbox";
import { TimeField } from "@/components/ui/TimeField";
import { useState, useSyncExternalStore } from "react";
import { isAuthRedirectError } from "@/lib/api";
import { currentAdminWorkspaceId, subscribeSessionUser } from "@/lib/auth/currentWorkspace";
import { useAdminWorkspace } from "@/lib/bookslot/hooks/useAdminWorkspace";
import { patchAdminWorkspace } from "@/lib/bookslot/workspaceAdminApi";
import type { WeeklyHourBlock } from "@/lib/bookslot/types";
import { normalizeWeeklyHours } from "@/lib/bookslot/weeklyHours";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { adminNav } from "@/lib/i18n/adminNav";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

export default function AdminOpeningHoursPage() {
  const workspaceId = useSyncExternalStore(subscribeSessionUser, currentAdminWorkspaceId, () => "");
  const { locale } = useAppLocale();
  const t = useBookslotTranslation();
  const title = adminNav(locale).find((item) => item.href === "/admin/opening-hours")?.label ?? t.admin.openingHours;
  const workspaceQuery = useAdminWorkspace(workspaceId);
  const [hours, setHours] = useState<WeeklyHourBlock[] | undefined>(undefined);
  const [syncedWorkspace, setSyncedWorkspace] = useState(workspaceQuery.data);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);
  if (workspaceQuery.data && workspaceQuery.data !== syncedWorkspace) {
    setSyncedWorkspace(workspaceQuery.data);
    setHours(normalizeWeeklyHours(workspaceQuery.data.weeklyHours));
  }
  const rows = hours ?? (workspaceQuery.data ? normalizeWeeklyHours(workspaceQuery.data.weeklyHours) : []);

  function updateDay(index: number, patch: Partial<WeeklyHourBlock>) {
    setHours((prev) => (prev ?? rows).map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  function copyWeekdays() {
    const weekday = rows[0];
    if (!weekday) return;
    setHours(
      rows.map((row, i) =>
        i >= 1 && i <= 4
          ? { ...row, closed: weekday.closed, opensAt: weekday.opensAt, closesAt: weekday.closesAt }
          : row,
      ),
    );
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setSaved(false);
    setError(null);
    try {
      await patchAdminWorkspace(workspaceId, { weeklyHours: rows });
      setSaved(true);
    } catch (err) {
      if (isAuthRedirectError(err)) return;
      setError(err instanceof Error ? err.message : "save_failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="section-title hidden md:block">{title}</h1>
        <button type="button" className="btn-ghost min-h-11 text-base md:text-sm" onClick={copyWeekdays}>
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
        {rows.map((row, index) => {
          const dayName = t.admin.weekdays[index];
          return (
            <div key={row.dayOfWeek} className="flex flex-col gap-2 py-2 sm:flex-row sm:items-center sm:gap-3">
              <div className="flex min-w-0 items-center gap-2 sm:min-w-[13.5rem] sm:shrink-0">
                <p className="min-w-0 flex-1 truncate text-base font-semibold sm:w-[6.75rem] sm:flex-none sm:text-sm sm:font-medium">{dayName}</p>
                <CheckboxField
                  labelClassName="flex min-h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap text-base sm:min-h-0 sm:text-sm"
                  checked={Boolean(row.closed)}
                  onChange={(e) => updateDay(index, { closed: e.target.checked })}
                  label={t.admin.closed}
                />
              </div>
              <div className="grid grid-cols-2 gap-2 sm:ml-auto sm:flex sm:w-auto sm:shrink-0">
                <TimeField
                  compact
                  disabled={Boolean(row.closed)}
                  value={row.opensAt ?? ""}
                  onChange={(e) => updateDay(index, { opensAt: e.target.value })}
                  aria-label={`${dayName} ${t.admin.from}`}
                />
                <TimeField
                  compact
                  disabled={Boolean(row.closed)}
                  value={row.closesAt ?? ""}
                  onChange={(e) => updateDay(index, { closesAt: e.target.value })}
                  aria-label={`${dayName} ${t.admin.to}`}
                />
              </div>
            </div>
          );
        })}
        <div className="sticky bottom-0 pt-4">
          <button type="submit" disabled={pending} className="btn-primary min-h-11 w-full disabled:opacity-50 sm:w-auto">
            {pending ? "…" : t.admin.saveHours}
          </button>
        </div>
      </form>
    </div>
  );
}
