"use client";

import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import {
  BusyBlockDialog,
  type BusyBlockDraft,
  type CalendarEventSavePayload,
} from "@/components/admin/BusyBlockDialog";
import { CalendarEventDialog } from "@/components/admin/CalendarEventDialog";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import {
  createAdminReservation,
  createBusyBlocks,
  deleteReservation,
  patchReservationStatus,
} from "@/lib/bookslot/adminApi";
import { createPatron } from "@/lib/bookslot/patronsAdminApi";
import { mapPatronAdminError } from "@/lib/bookslot/mapPatronAdminError";
import type { ReservationPublicDto } from "@/lib/bookslot/types";
import { currentAdminWorkspaceId } from "@/lib/auth/currentWorkspace";
import {
  type CalendarView,
  blockHeightPx,
  blockOffsetPx,
  calendarVisibleRange,
  formatVisibleRangeLabel,
  instantLocalDayKey,
  isCurrentVisibleRange,
  localDayKey,
  rangeToIso,
  shiftAnchor,
} from "@/lib/bookslot/calendarRange";
import { groupByDay } from "@/lib/bookslot/calendarWeek";
import { eventBlockStyle, eventPillStyle, eventStatusLabel } from "@/lib/bookslot/eventStatus";
import { useAdminReservations } from "@/lib/bookslot/hooks/useAdminReservations";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { adminNav } from "@/lib/i18n/adminNav";
import { intlLocale } from "@/lib/i18n/bookslotTranslations";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

type StatusFilter = "ALL" | ReservationPublicDto["status"];

const HOURS = Array.from({ length: 13 }, (_, i) => i + 8);

export function AdminCalendar() {
  const workspaceId = useMemo(() => currentAdminWorkspaceId(), []);
  const { locale } = useAppLocale();
  const t = useBookslotTranslation();
  const calendarTitle = adminNav(locale).find((item) => item.href === "/admin/calendar")?.label ?? t.admin.calendar;
  const dateLocale = intlLocale(locale);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<CalendarView>("week");
  const [anchor, setAnchor] = useState(() => new Date());
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [busyOpen, setBusyOpen] = useState(false);
  const [busyPending, setBusyPending] = useState(false);
  const [busyDraft, setBusyDraft] = useState<BusyBlockDraft>(() => defaultBusyDraft(new Date()));
  const [selectedEvent, setSelectedEvent] = useState<ReservationPublicDto | null>(null);
  const [statusPending, setStatusPending] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  const range = useMemo(() => calendarVisibleRange(view, anchor), [view, anchor]);
  const iso = useMemo(() => rangeToIso(range), [range]);
  const { data: items = [], isLoading, refetch } = useAdminReservations(workspaceId, iso.fromIso, iso.toIso);
  const filtered = useMemo(
    () => (statusFilter === "ALL" ? items : items.filter((r) => r.status === statusFilter)),
    [items, statusFilter],
  );
  const grouped = useMemo(() => groupByDay(filtered, range.days), [filtered, range.days]);

  async function setStatus(id: string, status: ReservationPublicDto["status"]): Promise<boolean> {
    setError(null);
    setStatusPending(true);
    try {
      await patchReservationStatus(id, status);
      setSelectedEvent(null);
      await refetch();
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "status_failed");
      return false;
    } finally {
      setStatusPending(false);
    }
  }

  async function removeReservation(id: string) {
    setError(null);
    setDeletePending(true);
    try {
      await deleteReservation(id);
      setDeleteId(null);
      setSelectedEvent(null);
      await refetch();
    } catch (e) {
      setError(e instanceof Error ? e.message : "delete_failed");
    } finally {
      setDeletePending(false);
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    await removeReservation(deleteId);
  }

  function openBusy(day: Date, hour = 10) {
    setError(null);
    setBusyDraft(busyDraftFrom(day, hour));
    setBusyOpen(true);
  }

  async function saveBusy(payload: CalendarEventSavePayload) {
    const starts = localDateTime(payload.date, payload.from);
    const ends = localDateTime(payload.date, payload.to);
    const durationMinutes = Math.round((ends.getTime() - starts.getTime()) / 60000);
    if (durationMinutes < 15) {
      setError("duration_invalid");
      return;
    }
    setBusyPending(true);
    setError(null);
    try {
      if (payload.kind === "reservation") {
        let patronId = payload.patronId;
        if (payload.newClient) {
          const created = await createPatron({
            workspaceId,
            givenName: payload.newClient.givenName,
            familyName: payload.newClient.familyName,
            phoneE164: payload.newClient.phone,
          });
          patronId = created.id;
        }
        await createAdminReservation({
          workspaceId,
          treatmentId: payload.treatmentId,
          patronId,
          startsAt: starts.toISOString(),
          durationMinutes,
        });
      } else {
        await createBusyBlocks({
          workspaceId,
          startsAt: starts.toISOString(),
          durationMinutes,
          note: payload.note,
          repeatWeeks: payload.repeatWeeks,
        });
      }
      setBusyOpen(false);
      await refetch();
    } catch (e) {
      setError(mapCalendarSaveError(e instanceof Error ? e.message : "save_failed", t.admin));
    } finally {
      setBusyPending(false);
    }
  }

  const showingToday = isCurrentVisibleRange(view, range);
  const views: CalendarView[] = ["day", "week", "month", "list"];
  const viewLabel: Record<CalendarView, string> = {
    day: t.admin.day,
    week: t.admin.week,
    month: t.admin.month,
    list: t.admin.list,
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="section-title">{calendarTitle}</h1>
        <div className="control-pill text-xs">
          {views.map((mode) => (
            <button
              key={mode}
              type="button"
              data-active={view === mode ? "true" : "false"}
              className="focus-ring"
              onClick={() => setView(mode)}
            >
              {viewLabel[mode]}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 sm:gap-4">
        <div
          role="group"
          aria-label={calendarTitle}
          className="glass-panel inline-flex items-center rounded-full p-1"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              setAnchor((d) => shiftAnchor(view, d, -1));
            }
            if (e.key === "ArrowRight") {
              e.preventDefault();
              setAnchor((d) => shiftAnchor(view, d, 1));
            }
          }}
        >
          <button
            type="button"
            className="focus-ring inline-flex size-10 items-center justify-center rounded-full text-foreground/75 transition hover:bg-[color-mix(in_srgb,var(--foreground)_7%,transparent)] hover:text-foreground active:scale-[0.96]"
            aria-label={t.admin.previous}
            onClick={() => setAnchor((d) => shiftAnchor(view, d, -1))}
          >
            <ChevronLeft className="size-5" strokeWidth={2.25} />
          </button>
          <button
            type="button"
            aria-pressed={showingToday}
            className={`focus-ring min-w-[6.75rem] rounded-full px-4 py-2 text-sm font-semibold tracking-tight transition active:scale-[0.98] ${
              showingToday
                ? "bg-[var(--accent)] text-[var(--accent-foreground)] shadow-[0_4px_12px_color-mix(in_srgb,var(--accent)_30%,transparent)]"
                : "text-foreground/85 hover:bg-[color-mix(in_srgb,var(--foreground)_7%,transparent)] hover:text-foreground"
            }`}
            onClick={() => setAnchor(new Date())}
          >
            {t.admin.today}
          </button>
          <button
            type="button"
            className="focus-ring inline-flex size-10 items-center justify-center rounded-full text-foreground/75 transition hover:bg-[color-mix(in_srgb,var(--foreground)_7%,transparent)] hover:text-foreground active:scale-[0.96]"
            aria-label={t.admin.next}
            onClick={() => setAnchor((d) => shiftAnchor(view, d, 1))}
          >
            <ChevronRight className="size-5" strokeWidth={2.25} />
          </button>
        </div>
        <p className="text-[1.05rem] font-semibold tracking-tight text-foreground first-letter:uppercase">
          {formatVisibleRangeLabel(view, range, dateLocale)}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <label className="flex items-center gap-2">
          {t.admin.status}
          <select
            className="field-control field-control-select py-1 text-xs"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
          >
            <option value="ALL">{t.admin.statusAll}</option>
            <option value="PENDING">{t.admin.statusPending}</option>
            <option value="CONFIRMED">{t.admin.statusConfirmed}</option>
            <option value="CANCELLED">{t.admin.statusCancelled}</option>
            <option value="NO_SHOW">{t.admin.statusNoShow}</option>
            <option value="BLOCKED">{t.admin.statusBlocked}</option>
          </select>
        </label>
        <button type="button" className="btn-secondary" onClick={() => openBusy(anchor)}>
          <Plus className="size-4" strokeWidth={2} aria-hidden />
          <span>{t.admin.busyBlockAdd}</span>
        </button>
      </div>
      {isLoading && <p className="text-sm text-foreground/60">{t.common.loading}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {!isLoading && !error && filtered.length === 0 && (
        <p className="glass-panel rounded-xl px-4 py-6 text-sm text-foreground/70">{t.admin.noReservations}</p>
      )}

      {(view === "day" || view === "week") && !isLoading && (
        <div className="overflow-x-auto">
          <div
            className="grid min-w-[48rem]"
            style={{ gridTemplateColumns: `4rem repeat(${range.days.length}, minmax(0, 1fr))` }}
          >
            <div />
            {range.days.map((day) => (
              <p key={localDayKey(day)} className="px-2 pb-2 text-xs font-semibold uppercase text-muted-foreground">
                {t.admin.weekdaysShort[(day.getDay() + 6) % 7]} {day.getDate()}
              </p>
            ))}
            <div className="relative border-r border-[var(--surface-border)]">
              {HOURS.map((h) => (
                <p
                  key={h}
                  className="absolute right-1 text-[10px] text-muted-foreground"
                  style={{ top: (h - 8) * 72 }}
                >
                  {String(h).padStart(2, "0")}:00
                </p>
              ))}
            </div>
            {range.days.map((day) => {
              const key = localDayKey(day);
              const dayItems = (grouped[key] ?? []).filter((r) => instantLocalDayKey(r.startsAt) === key);
              return (
                <div key={key} className="relative min-h-[936px] border-l border-[var(--surface-border)]">
                  {HOURS.map((h) => (
                    <button
                      key={h}
                      type="button"
                      className="absolute inset-x-0 border-t border-[var(--surface-border)]/60 hover:bg-[color-mix(in_srgb,var(--foreground)_5%,transparent)]"
                      style={{ top: (h - 8) * 72, height: 72 }}
                      aria-label={`${t.admin.busyBlockAdd} ${String(h).padStart(2, "0")}:00`}
                      onClick={() => openBusy(day, h)}
                    />
                  ))}
                  {dayItems.map((r) => {
                    const blocked = r.status === "BLOCKED";
                    return (
                    <button
                      key={r.id}
                      type="button"
                      className="absolute inset-x-1 z-[1] overflow-hidden rounded-lg px-1.5 py-1 text-left text-[11px]"
                      style={{
                        ...eventBlockStyle(r.status),
                        top: blockOffsetPx(r.startsAt),
                        height: blockHeightPx(r.treatmentSnapshot?.durationMinutes),
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedEvent(r);
                      }}
                    >
                      <span className="cal-event-title font-medium">
                        {blocked
                          ? r.guestGivenName || t.admin.statusBlocked
                          : `${r.guestGivenName ?? ""} ${r.guestFamilyName ?? ""}`.trim()}
                      </span>
                    </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {view === "month" && !isLoading && (
        <div className="grid grid-cols-7 gap-2">
          {t.admin.weekdaysShort.map((label) => (
            <p
              key={label}
              className="px-1 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              {label}
            </p>
          ))}
          {Array.from({ length: range.days[0] ? (range.days[0].getDay() + 6) % 7 : 0 }).map((_, i) => (
            <div key={`lead-${i}`} aria-hidden className="min-h-[7rem]" />
          ))}
          {range.days.map((day) => {
            const key = localDayKey(day);
            const dayItems = grouped[key] ?? [];
            return (
              <button
                key={key}
                type="button"
                className="glass-panel min-h-[7rem] rounded-xl p-2 text-left"
                onClick={() => {
                  setAnchor(day);
                  setView("day");
                }}
              >
                <p className="text-xs font-semibold">{day.getDate()}</p>
                <ul className="mt-1 space-y-1">
                  {dayItems.slice(0, 3).map((r) => (
                    <li key={r.id}>
                      <span
                        role="button"
                        tabIndex={0}
                        className="block truncate rounded px-1 py-0.5 text-[10px] hover:underline"
                        style={eventBlockStyle(r.status)}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEvent(r);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            e.stopPropagation();
                            setSelectedEvent(r);
                          }
                        }}
                      >
                        {r.guestGivenName}
                      </span>
                    </li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>
      )}

      {view === "list" && (
        <ul className="space-y-2">
          {filtered.map((r) => (
            <li key={r.id} className="glass-panel flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3 text-sm">
              <button
                type="button"
                className="min-w-0 flex-1 text-left"
                onClick={() => setSelectedEvent(r)}
              >
                <span>
                  {r.guestGivenName} {r.guestFamilyName}
                </span>
              </button>
              <span className="text-foreground/70">{new Date(r.startsAt).toLocaleString(dateLocale)}</span>
              <span style={eventPillStyle(r.status)}>
                {eventStatusLabel(r.status, t.admin)}
              </span>
              <div className="flex gap-1">
                {r.status === "PENDING" && (
                  <button
                    type="button"
                    className="rounded-lg border border-[var(--surface-border)] px-2 py-1 text-xs"
                    onClick={() => void setStatus(r.id, "CONFIRMED")}
                  >
                    {t.admin.confirm}
                  </button>
                )}
                {r.status !== "CANCELLED" && (
                  <button
                    type="button"
                    className="rounded-lg border border-red-500/40 px-2 py-1 text-xs text-red-600"
                    onClick={() => void setStatus(r.id, "CANCELLED")}
                  >
                    {t.admin.cancel}
                  </button>
                )}
                <button
                  type="button"
                  className="rounded-lg border border-red-500/40 px-2 py-1 text-xs text-red-600"
                  onClick={() => setDeleteId(r.id)}
                >
                  {t.admin.delete}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <CalendarEventDialog
        event={deleteId ? null : selectedEvent}
        pending={statusPending || deletePending}
        onClose={() => {
          if (!statusPending && !deletePending) setSelectedEvent(null);
        }}
        onStatus={(id, status) => setStatus(id, status)}
        onDelete={(id, options) => {
          if (options?.immediate) void removeReservation(id);
          else setDeleteId(id);
        }}
      />
      <ConfirmDialog
        open={Boolean(deleteId)}
        title={t.admin.deleteEventConfirm}
        confirmLabel={t.admin.delete}
        cancelLabel={t.common.cancel}
        pending={deletePending}
        onConfirm={() => void confirmDelete()}
        onCancel={() => {
          if (!deletePending) setDeleteId(null);
        }}
      />
      <BusyBlockDialog
        open={busyOpen}
        workspaceId={workspaceId}
        draft={busyDraft}
        pending={busyPending}
        error={error}
        onClose={() => {
          if (!busyPending) setBusyOpen(false);
        }}
        onSave={(payload) => void saveBusy(payload)}
      />
    </div>
  );
}

function mapCalendarSaveError(
  raw: string,
  copy: { slotConflict: string; patronExists: string },
): string {
  if (raw.includes("slot_conflict")) return copy.slotConflict;
  return mapPatronAdminError(raw, copy);
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function defaultBusyDraft(day: Date): BusyBlockDraft {
  return busyDraftFrom(day, 10);
}

function busyDraftFrom(day: Date, hour: number): BusyBlockDraft {
  const safeHour = Math.min(20, Math.max(8, hour));
  return {
    date: `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`,
    from: `${pad(safeHour)}:00`,
    to: `${pad(Math.min(21, safeHour + 1))}:00`,
  };
}

function localDateTime(date: string, time: string): Date {
  return new Date(`${date}T${time}:00`);
}
