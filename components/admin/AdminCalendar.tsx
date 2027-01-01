"use client";

import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { CalendarSyncButton } from "@/components/admin/CalendarSyncButton";
import {
  BusyBlockDialog,
  type BusyBlockDraft,
  type CalendarEventSavePayload,
} from "@/components/admin/BusyBlockDialog";
import { CalendarEventBlockContent } from "@/components/admin/CalendarEventBlockContent";
import { ChipScroll } from "@/components/ui/ChipScroll";
import { CalendarEventDialog } from "@/components/admin/CalendarEventDialog";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import {
  createAdminReservation,
  createBusyBlocks,
  deleteReservation,
  patchReservationStatus,
} from "@/lib/bookslot/adminApi";
import { createPatron } from "@/lib/bookslot/patronsAdminApi";
import { mapCalendarSaveError } from "@/lib/bookslot/mapCalendarSaveError";
import { uiStrings } from "@/lib/i18n/ui-strings";
import type { ReservationPublicDto } from "@/lib/bookslot/types";
import { isAuthRedirectError } from "@/lib/api";
import { currentAdminWorkspaceId, subscribeSessionUser } from "@/lib/auth/currentWorkspace";
import {
  type CalendarView,
  blockHeightPx,
  blockOffsetPx,
  calendarVisibleRange,
  defaultCalendarView,
  formatVisibleRangeLabel,
  instantLocalDayKey,
  isCurrentVisibleRange,
  localDayKey,
  rangeToIso,
  shiftAnchor,
} from "@/lib/bookslot/calendarRange";
import { groupByDay } from "@/lib/bookslot/calendarWeek";
import {
  applyDeepLink,
  type CalendarFilter,
  parseCalendarSearchParams,
  reservationStatusForFilter,
  shouldApplyAnchorFromSearch,
} from "@/lib/bookslot/calendarSearch";
import { eventStatusLabel } from "@/lib/bookslot/eventStatus";
import {
  calendarBlockClass,
  calendarHourClass,
  eventBlockClass,
  eventDotClass,
  eventPillClass,
} from "@/lib/csp/styleClasses";
import {
  calendarIntegrationConnected,
  fetchCalendarConnection,
  type CalendarConnectionDto,
} from "@/lib/bookslot/calendarConnectionApi";
import { useAdminReservations } from "@/lib/bookslot/hooks/useAdminReservations";
import { useCalendarLive } from "@/lib/bookslot/hooks/useCalendarLive";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { adminNav } from "@/lib/i18n/adminNav";
import { intlLocale } from "@/lib/i18n/bookslotTranslations";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

const HOURS = Array.from({ length: 13 }, (_, i) => i + 8);

const HIGHLIGHT_RING = "ring-2 ring-[var(--accent)] ring-offset-2 z-[2]";

const CHIP_BASE = "focus-ring shrink-0 rounded-full text-sm font-semibold min-h-11 px-3.5 py-2";
const CHIP_IDLE = `${CHIP_BASE} border border-[var(--surface-border)] bg-transparent text-foreground`;
const CHIP_NEW_SELECTED = `${CHIP_BASE} bg-[var(--accent)] text-[var(--accent-foreground)] shadow-[0_4px_12px_color-mix(in_srgb,var(--accent)_30%,transparent)]`;
const CHIP_OTHER_SELECTED = `${CHIP_BASE} border border-[color-mix(in_srgb,var(--accent)_45%,var(--surface-border))] bg-[color-mix(in_srgb,var(--accent)_8%,transparent)] text-foreground`;

export function AdminCalendar() {
  const workspaceId = useSyncExternalStore(subscribeSessionUser, currentAdminWorkspaceId, () => "");
  const { locale } = useAppLocale();
  const t = useBookslotTranslation();
  const calendarTitle = adminNav(locale).find((item) => item.href === "/admin/calendar")?.label ?? t.admin.calendar;
  const dateLocale = intlLocale(locale);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const parsedSearch = useMemo(() => parseCalendarSearchParams(searchParams), [searchParams]);
  const atQuery = searchParams.get("at");
  const eventQuery = searchParams.get("event");
  const prevAtEventRef = useRef({ at: atQuery, event: eventQuery });
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<CalendarView>("week");
  const [anchor, setAnchor] = useState(() => parsedSearch.at ?? new Date());
  const [statusFilter, setStatusFilter] = useState<CalendarFilter>(parsedSearch.filter);
  const appliedEventRef = useRef<string | null>(null);
  const scrolledForId = useRef<string | null>(null);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [busyOpen, setBusyOpen] = useState(false);
  const [busyPending, setBusyPending] = useState(false);
  const [busyDraft, setBusyDraft] = useState<BusyBlockDraft>(() => defaultBusyDraft(new Date()));
  const [selectedEvent, setSelectedEvent] = useState<ReservationPublicDto | null>(null);
  const [statusPending, setStatusPending] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [connection, setConnection] = useState<CalendarConnectionDto | null>(null);

  const range = useMemo(() => calendarVisibleRange(view, anchor), [view, anchor]);
  const iso = useMemo(() => rangeToIso(range), [range]);
  const { data: items = [], isLoading, refetch } = useAdminReservations(workspaceId, iso.fromIso, iso.toIso);
  useCalendarLive(workspaceId);
  const showCalendarSync = calendarIntegrationConnected(connection);

  const loadConnection = useCallback(async () => {
    if (!workspaceId) {
      setConnection(null);
      return;
    }
    try {
      setConnection(await fetchCalendarConnection(workspaceId));
    } catch (e) {
      if (isAuthRedirectError(e)) return;
    }
  }, [workspaceId]);

  useEffect(() => {
    void loadConnection();
  }, [loadConnection]);
  const statusForFilter = reservationStatusForFilter(statusFilter);
  const filtered = useMemo(
    () => (statusForFilter === "ALL" ? items : items.filter((r) => r.status === statusForFilter)),
    [items, statusForFilter],
  );
  const grouped = useMemo(() => groupByDay(filtered, range.days), [filtered, range.days]);
  const pendingCount = useMemo(() => items.filter((r) => r.status === "PENDING").length, [items]);

  useEffect(() => {
    setView(defaultCalendarView(window.innerWidth));
  }, []);

  useEffect(() => {
    setStatusFilter(parsedSearch.filter);
  }, [parsedSearch.filter]);

  useEffect(() => {
    const prev = prevAtEventRef.current;
    if (shouldApplyAnchorFromSearch(prev.at, atQuery, prev.event, eventQuery) && parsedSearch.at) {
      setAnchor(parsedSearch.at);
    }
    prevAtEventRef.current = { at: atQuery, event: eventQuery };
  }, [atQuery, eventQuery, parsedSearch.at]);

  useEffect(() => {
    if (isLoading) return;
    const key = `${parsedSearch.eventId ?? ""}:${iso.fromIso}:${iso.toIso}`;
    if (appliedEventRef.current === key) return;
    appliedEventRef.current = key;
    const result = applyDeepLink(parsedSearch, items);
    if (result.openDialog && result.selectedId) {
      const event = items.find((r) => r.id === result.selectedId) ?? null;
      setSelectedEvent(event);
      setHighlightId(result.selectedId);
    } else if (parsedSearch.eventId) {
      setHighlightId(null);
    }
  }, [isLoading, items, parsedSearch, iso.fromIso, iso.toIso]);

  function replaceCalendarQuery(nextFilter: CalendarFilter) {
    const next = new URLSearchParams(searchParams.toString());
    next.set("filter", nextFilter);
    const qs = next.toString();
    const url = qs ? `${pathname}?${qs}` : pathname;
    window.history.replaceState(window.history.state, "", url);
  }

  function bindHighlightRef(id: string) {
    return (el: HTMLElement | null) => {
      if (!el || highlightId !== id) return;
      if (scrolledForId.current === id) return;
      scrolledForId.current = id;
      el.scrollIntoView({ block: "center", inline: "nearest" });
    };
  }

  function eventHighlightClass(id: string, idleZ = "z-[1]") {
    return highlightId === id ? HIGHLIGHT_RING : idleZ;
  }

  async function setStatus(id: string, status: ReservationPublicDto["status"]): Promise<boolean> {
    setError(null);
    setStatusPending(true);
    try {
      await patchReservationStatus(id, status);
      setSelectedEvent(null);
      await refetch();
      return true;
    } catch (e) {
      if (isAuthRedirectError(e)) return false;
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
      if (isAuthRedirectError(e)) return;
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
      setError(uiStrings(locale).errDurationInvalid);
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
            locale,
            staffAttestedConsentAt: payload.newClient.staffAttestedConsentAt,
          });
          patronId = created.id;
        }
        await createAdminReservation({
          workspaceId,
          treatmentId: payload.treatmentId,
          patronId,
          startsAt: starts.toISOString(),
          durationMinutes,
          optionId: payload.optionId,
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
      if (isAuthRedirectError(e)) return;
      setError(
        mapCalendarSaveError(
          e instanceof Error ? e.message : "save_failed",
          t.admin,
          uiStrings(locale).errDurationInvalid,
        ),
      );
    } finally {
      setBusyPending(false);
    }
  }

  const showingToday = isCurrentVisibleRange(view, range);
  const todayKey = localDayKey(new Date());
  const views: CalendarView[] = ["day", "week", "month", "list"];
  const viewLabel: Record<CalendarView, string> = {
    day: t.admin.day,
    week: t.admin.week,
    month: t.admin.month,
    list: t.admin.list,
  };

  return (
    <div className="admin-cal space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <h1 className="section-title hidden md:block">{calendarTitle}</h1>
        <div className="control-pill">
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
      <div className="flex min-w-0 flex-col gap-2 md:flex-row md:flex-wrap md:items-center md:gap-4">
        <div
          role="group"
          aria-label={calendarTitle}
          className="glass-panel flex w-full items-center rounded-full p-1 md:inline-flex md:w-fit"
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
            className="focus-ring inline-flex size-11 items-center justify-center rounded-full text-foreground/75 transition hover:bg-[color-mix(in_srgb,var(--foreground)_7%,transparent)] hover:text-foreground active:scale-[0.96]"
            aria-label={t.admin.previous}
            onClick={() => setAnchor((d) => shiftAnchor(view, d, -1))}
          >
            <ChevronLeft className="size-5" strokeWidth={2.25} />
          </button>
          <button
            type="button"
            aria-pressed={showingToday}
            className={`focus-ring min-h-11 flex-1 rounded-full px-4 py-2 text-base font-semibold tracking-tight transition active:scale-[0.98] md:flex-none md:min-w-[6.75rem] md:text-sm ${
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
            className="focus-ring inline-flex size-11 items-center justify-center rounded-full text-foreground/75 transition hover:bg-[color-mix(in_srgb,var(--foreground)_7%,transparent)] hover:text-foreground active:scale-[0.96]"
            aria-label={t.admin.next}
            onClick={() => setAnchor((d) => shiftAnchor(view, d, 1))}
          >
            <ChevronRight className="size-5" strokeWidth={2.25} />
          </button>
        </div>
        <p className="min-w-0 text-[1.05rem] font-semibold tracking-tight text-foreground first-letter:uppercase">
          {formatVisibleRangeLabel(view, range, dateLocale)}
        </p>
      </div>
      <div className="flex min-w-0 flex-col gap-3 text-sm sm:flex-row sm:flex-wrap sm:items-center">
        <ChipScroll aria-label={t.admin.filterAll}>
          {(
            [
              { filter: "all", label: t.admin.filterAll },
              { filter: "pending", label: t.admin.filterNew },
              { filter: "confirmed", label: t.admin.statusConfirmed },
              { filter: "cancelled", label: t.admin.statusCancelled },
              { filter: "no_show", label: t.admin.statusNoShow },
              { filter: "blocked", label: t.admin.statusBlocked },
            ] as const
          ).map((chip) => {
            const selected = statusFilter === chip.filter;
            const className =
              selected && chip.filter === "pending"
                ? CHIP_NEW_SELECTED
                : selected
                  ? CHIP_OTHER_SELECTED
                  : CHIP_IDLE;
            return (
              <button
                key={chip.filter}
                type="button"
                aria-pressed={selected}
                className={className}
                onClick={() => {
                  setStatusFilter(chip.filter);
                  replaceCalendarQuery(chip.filter);
                }}
              >
                {chip.label}
                {chip.filter === "pending" && pendingCount > 0 ? (
                  <span className="ml-1 inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--accent-foreground)_22%,transparent)] px-1 text-xs tabular-nums">
                    {pendingCount}
                  </span>
                ) : null}
              </button>
            );
          })}
        </ChipScroll>
        <button
          type="button"
          className="btn-secondary min-h-11 w-full justify-center sm:w-auto"
          onClick={() => openBusy(anchor)}
        >
          <Plus className="size-4" strokeWidth={2} aria-hidden />
          <span>{t.admin.busyBlockAdd}</span>
        </button>
        <CalendarSyncButton
          workspaceId={workspaceId}
          visible={showCalendarSync}
          onSynced={async () => {
            await refetch();
          }}
        />
      </div>
      {isLoading && <p className="text-sm text-foreground/60">{t.common.loading}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {!isLoading && !error && filtered.length === 0 && view === "list" && (
        <p className="glass-panel rounded-xl px-4 py-6 text-sm text-foreground/70">
          {statusFilter === "pending" ? t.admin.noNewReservations : t.admin.noReservations}
        </p>
      )}

      {(view === "day" || view === "week") && !isLoading && (
        <div className={`admin-cal-board ${view === "week" ? "admin-cal-board--week" : "admin-cal-board--day"}`}>
          <div className="admin-cal-board-inner">
            <div className="admin-cal-gutter-fixed">
              <div className="admin-cal-head" aria-hidden />
              <div className="admin-cal-gutter-col">
                {HOURS.map((h) => (
                  <p key={h} className={`admin-cal-hour-label ${calendarHourClass(h)}`}>
                    {String(h).padStart(2, "0")}:00
                  </p>
                ))}
              </div>
            </div>
            <div className="admin-cal-board-scroll">
              <div
                className={`admin-cal-grid admin-cal-cols-${Math.min(7, Math.max(1, range.days.length))}`}
              >
                {range.days.map((day) => {
                  const key = localDayKey(day);
                  const isToday = key === todayKey;
                  return (
                    <p
                      key={key}
                      className={`admin-cal-head ${isToday ? "admin-cal-head--today" : ""}`}
                    >
                      <span>{t.admin.weekdaysShort[(day.getDay() + 6) % 7]}</span>
                      <span className="admin-cal-head-date">{day.getDate()}</span>
                    </p>
                  );
                })}
                {range.days.map((day) => {
                  const key = localDayKey(day);
                  const isToday = key === todayKey;
                  const dayItems = (grouped[key] ?? []).filter((r) => instantLocalDayKey(r.startsAt) === key);
                  return (
                    <div
                      key={key}
                      className={`admin-cal-day-col ${isToday ? "admin-cal-day-col--today" : ""}`}
                    >
                      {HOURS.map((h) => (
                        <button
                          key={h}
                          type="button"
                          className={`admin-cal-slot ${calendarHourClass(h)} hover:bg-[color-mix(in_srgb,var(--foreground)_5%,transparent)]`}
                          aria-label={`${t.admin.busyBlockAdd} ${String(h).padStart(2, "0")}:00`}
                          onClick={() => openBusy(day, h)}
                        />
                      ))}
                      {dayItems.map((r) => {
                        const blockHeight = blockHeightPx(r.treatmentSnapshot?.durationMinutes);
                        return (
                          <button
                            key={r.id}
                            ref={bindHighlightRef(r.id)}
                            type="button"
                            className={`admin-cal-event ${eventBlockClass(r.status)} ${calendarBlockClass(blockOffsetPx(r.startsAt), blockHeight)} ${eventHighlightClass(r.id)}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedEvent(r);
                            }}
                          >
                            <CalendarEventBlockContent
                              reservation={r}
                              layout="week"
                              blockedLabel={t.admin.statusBlocked}
                              locale={locale}
                              timeLocale={dateLocale}
                              showMeta={blockHeight >= 44}
                            />
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {view === "month" && !isLoading && (
        <div className="admin-cal-month">
          {t.admin.weekdaysShort.map((label) => (
            <p key={label} className="admin-cal-month-dow">
              {label}
            </p>
          ))}
          {Array.from({ length: range.days[0] ? (range.days[0].getDay() + 6) % 7 : 0 }).map((_, i) => (
            <div key={`lead-${i}`} aria-hidden className="admin-cal-month-cell opacity-0" />
          ))}
          {range.days.map((day) => {
            const key = localDayKey(day);
            const dayItems = grouped[key] ?? [];
            const isToday = key === todayKey;
            return (
              <button
                key={key}
                type="button"
                className={`admin-cal-month-cell glass-panel ${isToday ? "ring-1 ring-[var(--accent)]" : ""}`}
                onClick={() => {
                  setAnchor(day);
                  setView("day");
                }}
              >
                <p className={`text-sm font-semibold ${isToday ? "text-[var(--accent)]" : ""}`}>
                  {day.getDate()}
                </p>
                {dayItems.length > 0 ? (
                  <div className="admin-cal-month-dots md:hidden" aria-hidden>
                    {dayItems.slice(0, 4).map((r) => (
                      <span
                        key={r.id}
                        className={`admin-cal-month-dot ${eventDotClass(r.status)}`}
                      />
                    ))}
                    {dayItems.length > 4 ? (
                      <span className="admin-cal-month-more">+{dayItems.length - 4}</span>
                    ) : null}
                  </div>
                ) : null}
                <ul className="mt-1 hidden space-y-1 md:block">
                  {dayItems.slice(0, 3).map((r) => (
                    <li key={r.id}>
                      <span
                        role="button"
                        tabIndex={0}
                        ref={bindHighlightRef(r.id)}
                        className={`block truncate rounded px-1 py-1 text-xs hover:underline ${eventBlockClass(r.status)} ${eventHighlightClass(r.id, "")}`}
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
                        <CalendarEventBlockContent
                          reservation={r}
                          layout="month"
                          blockedLabel={t.admin.statusBlocked}
                          locale={locale}
                          timeLocale={dateLocale}
                        />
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
            <li
              key={r.id}
              ref={bindHighlightRef(r.id)}
              className={`admin-cal-list-item glass-panel rounded-xl px-4 py-3.5 text-base ${eventHighlightClass(r.id, "")}`}
            >
              <button
                type="button"
                className="min-w-0 flex-1 text-left"
                onClick={() => setSelectedEvent(r)}
              >
                <CalendarEventBlockContent
                  reservation={r}
                  layout="list"
                  blockedLabel={t.admin.statusBlocked}
                  locale={locale}
                  timeLocale={dateLocale}
                />
              </button>
              <span className="text-foreground/70">
                {new Date(r.startsAt).toLocaleString(dateLocale, {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              <span className={eventPillClass(r.status)}>
                {eventStatusLabel(r.status, t.admin)}
              </span>
              <div className="flex flex-wrap gap-1">
                {r.status === "PENDING" && (
                  <button
                    type="button"
                    className="min-h-11 rounded-lg border border-[var(--surface-border)] px-3 py-2 text-sm sm:min-h-10"
                    onClick={() => void setStatus(r.id, "CONFIRMED")}
                  >
                    {t.admin.confirm}
                  </button>
                )}
                {r.status !== "CANCELLED" && (
                  <button
                    type="button"
                    className="min-h-11 rounded-lg border border-red-500/40 px-3 py-2 text-sm text-red-600 sm:min-h-10"
                    onClick={() => setSelectedEvent(r)}
                  >
                    {t.admin.cancel}
                  </button>
                )}
                <button
                  type="button"
                  className="min-h-11 rounded-lg border border-red-500/40 px-3 py-2 text-sm text-red-600 sm:min-h-10"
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
          if (!statusPending && !deletePending) {
            setSelectedEvent(null);
            setHighlightId(null);
          }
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
