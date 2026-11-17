"use client"

import { useMemo, useState } from "react"
import { UserRound } from "lucide-react"
import { useTranslation } from "@/lib/i18n/useTranslation"
import type { VenueShift, VenueShiftMember, VenueShiftStaff } from "@/lib/sushiboss/shopVenueShift"
import {
    SHIFT_ROLE_ORDER,
    memberDisplayName,
    shiftRoleLabelKey,
    RoleAddControl,
    ReplaceDialog,
} from "@/components/sushiboss/VenueShiftHelpers"

type Role = "COURIER" | "VENUE" | "KITCHEN"

type SelectedMember = { login: string; role: Role; firstName: string; lastName: string }

type Props = {
    shift: VenueShift | null
    staff: VenueShiftStaff[]
    loading?: boolean
    compact?: boolean
    onStart: (members: { login: string; role: string }[]) => Promise<void>
    onEnd: () => Promise<void>
    onAddMember: (login: string, role: string) => Promise<void>
    onRemoveMember: (login: string) => Promise<void>
    onReplaceMember: (login: string, newLogin: string, role: string) => Promise<void>
}

export function VenueShiftPanel({
    shift,
    staff,
    loading = false,
    compact = false,
    onStart,
    onEnd,
    onAddMember,
    onRemoveMember,
    onReplaceMember,
}: Props) {
    const t = useTranslation()
    const v = t.venue
    const isActive = Boolean(shift && !shift.endedAt)
    const [endConfirmOpen, setEndConfirmOpen] = useState(false)
    const [endBusy, setEndBusy] = useState(false)
    const [endError, setEndError] = useState<string | null>(null)

    async function handleEnd() {
        setEndBusy(true)
        setEndError(null)
        try {
            await onEnd()
            setEndConfirmOpen(false)
        } catch (e) {
            setEndError(e instanceof Error ? e.message : v.shiftError)
        } finally {
            setEndBusy(false)
        }
    }

    return (
        <div className="glass no-glass-hover rounded-2xl p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <UserRound className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                    <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{v.shiftTitle}</h2>
                </div>
                {isActive ? (
                    <button
                        type="button"
                        disabled={endBusy}
                        onClick={() => setEndConfirmOpen((prev) => !prev)}
                        className="rounded-xl border border-rose-500/50 px-4 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-600 hover:text-white dark:text-rose-400 dark:hover:bg-rose-600 dark:hover:text-white disabled:opacity-50"
                    >
                        {v.shiftEndButton}
                    </button>
                ) : null}
            </div>

            {endConfirmOpen && isActive ? (
                <div className="mt-3 rounded-xl border border-rose-500/40 bg-rose-500/5 p-3 text-sm">
                    <p className="text-zinc-700 dark:text-zinc-200">{v.shiftEndConfirmPrompt}</p>
                    <div className="mt-2 flex flex-wrap justify-end gap-2">
                        <button
                            type="button"
                            disabled={endBusy}
                            onClick={() => setEndConfirmOpen(false)}
                            className="rounded-xl border border-black/15 px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-black/[0.04] disabled:opacity-50 dark:border-sushiboss-ash/25 dark:text-sushiboss-dust dark:hover:bg-white/[0.06]"
                        >
                            {v.shiftCancel}
                        </button>
                        <button
                            type="button"
                            disabled={endBusy}
                            onClick={() => void handleEnd()}
                            className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-500 disabled:opacity-50"
                        >
                            {v.shiftEndConfirm}
                        </button>
                    </div>
                    {endError ? <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">{endError}</p> : null}
                </div>
            ) : null}

            {loading ? (
                <p className="mt-3 text-sm text-zinc-500">{v.shiftLoading}</p>
            ) : isActive && shift ? (
                <ActiveShiftView
                    shift={shift}
                    staff={staff}
                    compact={compact}
                    onAddMember={onAddMember}
                    onRemoveMember={onRemoveMember}
                    onReplaceMember={onReplaceMember}
                />
            ) : (
                <StartShiftView staff={staff} compact={compact} onStart={onStart} />
            )}
        </div>
    )
}

function StartShiftView({
    staff,
    compact,
    onStart,
}: {
    staff: VenueShiftStaff[]
    compact: boolean
    onStart: (members: { login: string; role: string }[]) => Promise<void>
}) {
    const t = useTranslation()
    const v = t.venue
    const [selected, setSelected] = useState<SelectedMember[]>([])
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const selectedLoginsByRole = useMemo(() => {
        const map: Record<Role, Set<string>> = { COURIER: new Set(), VENUE: new Set(), KITCHEN: new Set() }
        for (const m of selected) map[m.role].add(m.login)
        return map
    }, [selected])

    function availableForRole(role: Role): VenueShiftStaff[] {
        return staff.filter((s) => (s.roles ?? []).includes(role) && !selectedLoginsByRole[role].has(s.login))
    }

    function addMember(role: Role, login: string) {
        const s = staff.find((x) => x.login === login)
        if (!s) return
        setSelected((prev) => [...prev, { login, role, firstName: s.firstName, lastName: s.lastName }])
    }

    function removeMember(login: string, role: Role) {
        setSelected((prev) => prev.filter((m) => !(m.login === login && m.role === role)))
    }

    async function handleStart() {
        if (selected.length === 0) return
        setBusy(true)
        setError(null)
        try {
            await onStart(selected.map((m) => ({ login: m.login, role: m.role })))
        } catch (e) {
            setError(e instanceof Error ? e.message : v.shiftError)
        } finally {
            setBusy(false)
        }
    }

    return (
        <div className="mt-3 space-y-4">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">{v.shiftNotStartedHint}</p>

            {staff.length === 0 ? (
                <p className="text-sm text-rose-600 dark:text-rose-400">{v.shiftAvailableStaffEmpty}</p>
            ) : (
                <div className={compact ? "grid gap-3 grid-cols-1" : "grid gap-3 sm:grid-cols-2 lg:grid-cols-3"}>
                    {SHIFT_ROLE_ORDER.map((role) => {
                        const roleLabel = v[shiftRoleLabelKey(role)]
                        const available = availableForRole(role)
                        const selectedForRole = selected.filter((m) => m.role === role)
                        return (
                            <div key={role} className="flex min-w-0 flex-col rounded-xl border border-black/10 bg-white/60 p-3 dark:border-white/10 dark:bg-white/5">
                                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                                    {roleLabel}
                                </p>
                                {selectedForRole.length > 0 ? (
                                    <ul className="mt-2 space-y-2">
                                        {selectedForRole.map((m) => (
                                            <li key={m.login} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                                                <span className="min-w-0 truncate text-zinc-800 dark:text-zinc-100">{memberDisplayName(m)}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => removeMember(m.login, role)}
                                                    className="shrink-0 rounded-md border border-rose-500/40 px-2 py-0.5 text-xs text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400"
                                                >
                                                    {v.shiftRemoveMember}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="mt-2 text-xs text-zinc-500">—</p>
                                )}
                                <RoleAddControl
                                    options={available}
                                    placeholder={v.shiftAddMemberPlaceholder}
                                    addLabel={v.shiftAddMember}
                                    onAdd={(login) => addMember(role, login)}
                                />
                            </div>
                        )
                    })}
                </div>
            )}

            {error ? <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p> : null}

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                    <p className="text-xs text-zinc-500">{v.shiftActionsBlockedHint}</p>
                    {selected.length === 0 ? (
                        <p className="text-xs text-zinc-500">{v.shiftNoStaffSelected}</p>
                    ) : null}
                </div>
                <button
                    type="button"
                    disabled={busy || selected.length === 0}
                    onClick={() => void handleStart()}
                    className="h-10 rounded-xl bg-rose-600 px-4 text-sm font-medium text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {v.shiftStartButton}
                </button>
            </div>
        </div>
    )
}

function ActiveShiftView({
    shift,
    staff,
    compact,
    onAddMember,
    onRemoveMember,
    onReplaceMember,
}: {
    shift: VenueShift
    staff: VenueShiftStaff[]
    compact: boolean
    onAddMember: (login: string, role: string) => Promise<void>
    onRemoveMember: (login: string) => Promise<void>
    onReplaceMember: (login: string, newLogin: string, role: string) => Promise<void>
}) {
    const t = useTranslation()
    const v = t.venue
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [replaceFor, setReplaceFor] = useState<VenueShiftMember | null>(null)

    const activeMembers = useMemo(() => shift.members.filter((m) => !m.removedAt), [shift.members])

    const activeLoginsByRole = useMemo(() => {
        const map: Record<string, Set<string>> = {}
        for (const m of activeMembers) {
            if (!map[m.role]) map[m.role] = new Set()
            map[m.role].add(m.login)
        }
        return map
    }, [activeMembers])

    function availableForRole(role: string, excludeLogin?: string): VenueShiftStaff[] {
        const taken = activeLoginsByRole[role] ?? new Set<string>()
        return staff.filter((s) => (s.roles ?? []).includes(role) && !taken.has(s.login) && s.login !== excludeLogin)
    }

    async function run(fn: () => Promise<void>) {
        setBusy(true)
        setError(null)
        try {
            await fn()
        } catch (e) {
            setError(e instanceof Error ? e.message : v.shiftError)
        } finally {
            setBusy(false)
        }
    }

    return (
        <div className="mt-3 space-y-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-black/5 bg-black/[0.02] px-3 py-2 text-xs text-zinc-500 dark:border-white/5 dark:bg-white/[0.03] dark:text-zinc-400">
                <span className="flex items-center gap-1.5">
                    <span className="text-zinc-400 dark:text-zinc-500">{v.shiftStartedAt}:</span>
                    <span className="font-medium tabular-nums text-zinc-700 dark:text-zinc-200">
                        {shift.startedAt ? new Date(shift.startedAt).toLocaleTimeString() : "—"}
                    </span>
                </span>
                <span className="hidden h-3 w-px bg-black/10 dark:bg-white/10 sm:inline-block" aria-hidden />
                <span className="flex items-center gap-1.5">
                    <span className="text-zinc-400 dark:text-zinc-500">{v.shiftStartedBy}:</span>
                    <span className="font-medium text-zinc-700 dark:text-zinc-200">{shift.startedByLogin}</span>
                </span>
            </div>

            <div className={compact ? "grid gap-3 grid-cols-1" : "grid gap-3 sm:grid-cols-2 lg:grid-cols-3"}>
                {SHIFT_ROLE_ORDER.map((role) => {
                    const roleLabel = v[shiftRoleLabelKey(role)]
                    const members = activeMembers.filter((m) => m.role === role)
                    const available = availableForRole(role)
                    return (
                        <div key={role} className="flex min-w-0 flex-col rounded-xl border border-black/10 bg-white/60 p-3 dark:border-white/10 dark:bg-white/5">
                            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                                {roleLabel}
                            </p>
                            {members.length > 0 ? (
                                <ul className="mt-2 space-y-2">
                                    {members.map((m) => (
                                        <li key={m.login} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                                            <span className="min-w-0 truncate text-zinc-800 dark:text-zinc-100">{memberDisplayName(m)}</span>
                                            <span className="flex shrink-0 gap-1">
                                                <button
                                                    type="button"
                                                    disabled={busy}
                                                    onClick={() => setReplaceFor(m)}
                                                    className="rounded-md border border-rose-500/40 px-2 py-0.5 text-xs text-rose-600 transition hover:bg-rose-500/10 disabled:opacity-50 dark:text-rose-400"
                                                >
                                                    {v.shiftReplaceMember}
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={busy}
                                                    onClick={() => void run(() => onRemoveMember(m.login))}
                                                    className="rounded-md border border-black/10 px-2 py-0.5 text-xs text-zinc-600 transition hover:bg-black/5 disabled:opacity-50 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/10"
                                                >
                                                    {v.shiftRemoveMember}
                                                </button>
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="mt-2 text-xs text-zinc-500">—</p>
                            )}
                            <RoleAddControl
                                options={available}
                                placeholder={v.shiftAddMemberPlaceholder}
                                addLabel={v.shiftAddMember}
                                disabled={busy}
                                onAdd={(login) => void run(() => onAddMember(login, role))}
                            />
                        </div>
                    )
                })}
            </div>

            {error ? <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p> : null}

            {replaceFor ? (
                <ReplaceDialog
                    member={replaceFor}
                    options={availableForRole(replaceFor.role, replaceFor.login)}
                    busy={busy}
                    onClose={() => setReplaceFor(null)}
                    onConfirm={async (newLogin) => {
                        await run(() => onReplaceMember(replaceFor.login, newLogin, replaceFor.role))
                        setReplaceFor(null)
                    }}
                />
            ) : null}
        </div>
    )
}
