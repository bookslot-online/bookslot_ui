"use client";

import { useMemo, useState } from "react";
import { patchReservationStatus } from "@/lib/bookslot/adminApi";
import type { ReservationPublicDto } from "@/lib/bookslot/types";
import { currentAdminWorkspaceId } from "@/lib/auth/jwtWorkspace";
import { CalendarWeekGrid } from "@/components/admin/CalendarWeekGrid";
import { groupByDay, weekRangeIso } from "@/lib/bookslot/calendarWeek";
import { useAdminReservations } from "@/lib/bookslot/hooks/useAdminReservations";

type ViewMode = "week" | "list";
type StatusFilter = "ALL" | ReservationPublicDto["status"];

export default function AdminCalendarPage() {
  const workspaceId = useMemo(() => currentAdminWorkspaceId(), []);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<ViewMode>("week");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const week = useMemo(() => weekRangeIso(), []);
  const { data: items = [], isLoading, refetch } = useAdminReservations(workspaceId, week.from, week.to);
  const filtered = useMemo(
    () => (statusFilter === "ALL" ? items : items.filter((r) => r.status === statusFilter)),
    [items, statusFilter],
  );
  const grouped = useMemo(() => groupByDay(filtered, week.days), [filtered, week.days]);

  async function setStatus(id: string, status: ReservationPublicDto["status"]) {
    setError(null);
    try {
      await patchReservationStatus(id, status);
      await refetch();
    } catch (e) {
      setError(e instanceof Error ? e.message : "status_failed");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="section-title">Kalendář</h1>
        <div className="control-pill text-xs">
          <button
            type="button"
            data-active={view === "week" ? "true" : "false"}
            className="focus-ring"
            onClick={() => setView("week")}
          >
            Týden
          </button>
          <button
            type="button"
            data-active={view === "list" ? "true" : "false"}
            className="focus-ring"
            onClick={() => setView("list")}
          >
            Seznam
          </button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="text-foreground/70">
          Workspace <code className="text-xs">{workspaceId}</code>
        </span>
        <label className="flex items-center gap-2">
          Stav
          <select
            className="field-control field-control-select py-1 text-xs"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
          >
            <option value="ALL">Vše</option>
            <option value="PENDING">Čeká</option>
            <option value="CONFIRMED">Potvrzeno</option>
            <option value="CANCELLED">Zrušeno</option>
            <option value="NO_SHOW">No-show</option>
          </select>
        </label>
      </div>
      {isLoading && <p className="text-sm text-foreground/60">Načítání…</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {!isLoading && !error && filtered.length === 0 && (
        <p className="glass-panel rounded-xl px-4 py-6 text-sm text-foreground/70">Žádné rezervace v tomto období.</p>
      )}
      {view === "week" && !isLoading && (
        <CalendarWeekGrid
          days={week.days}
          grouped={grouped}
          onConfirm={(id) => void setStatus(id, "CONFIRMED")}
          onCancel={(id) => void setStatus(id, "CANCELLED")}
        />
      )}
      {view === "list" && (
        <ul className="space-y-2">
          {filtered.map((r) => (
            <li key={r.id} className="glass-panel flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3 text-sm">
              <span>
                {r.guestGivenName} {r.guestFamilyName}
              </span>
              <span className="text-foreground/70">{new Date(r.startsAt).toLocaleString("cs-CZ")}</span>
              <span className="rounded-full bg-foreground/10 px-2 py-0.5 text-xs uppercase">{r.status}</span>
              <div className="flex gap-1">
                {r.status === "PENDING" && (
                  <button
                    type="button"
                    className="rounded-lg border border-[var(--surface-border)] px-2 py-1 text-xs focus-visible:ring-2 focus-visible:ring-[var(--accent,#c9a27a)]"
                    onClick={() => void setStatus(r.id, "CONFIRMED")}
                  >
                    Potvrdit
                  </button>
                )}
                {r.status !== "CANCELLED" && (
                  <button
                    type="button"
                    className="rounded-lg border border-red-500/40 px-2 py-1 text-xs text-red-600 focus-visible:ring-2 focus-visible:ring-red-400"
                    onClick={() => void setStatus(r.id, "CANCELLED")}
                  >
                    Zrušit
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}