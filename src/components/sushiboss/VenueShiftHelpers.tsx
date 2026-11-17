"use client"

import { useState } from "react"
import { useTranslation } from "@/lib/i18n/useTranslation"
import type { VenueShiftMember, VenueShiftStaff } from "@/lib/sushiboss/shopVenueShift"

type Role = "COURIER" | "VENUE" | "KITCHEN"

export function staffDisplayName(s: { firstName: string; lastName: string; login: string }): string {
    const full = `${s.firstName ?? ""} ${s.lastName ?? ""}`.trim()
    return full ? `${full} (${s.login})` : s.login
}

export function memberDisplayName(m: { firstName: string; lastName: string; login: string }): string {
    const full = `${m.firstName ?? ""} ${m.lastName ?? ""}`.trim()
    return full || m.login
}

export const SHIFT_ROLE_ORDER: Role[] = ["COURIER", "VENUE", "KITCHEN"]

export function shiftRoleLabelKey(role: Role): "shiftRoleCourier" | "shiftRoleVenue" | "shiftRoleKitchen" {
    if (role === "COURIER") return "shiftRoleCourier"
    if (role === "VENUE") return "shiftRoleVenue"
    return "shiftRoleKitchen"
}

/** A compact <select> + "Add" button used to attach staff to a role group. */
export function RoleAddControl({
    options,
    placeholder,
    addLabel,
    disabled,
    onAdd,
}: {
    options: VenueShiftStaff[]
    placeholder: string
    addLabel: string
    disabled?: boolean
    onAdd: (login: string) => void
}) {
    const [value, setValue] = useState("")
    if (options.length === 0) return null
    return (
        <div className="mt-2 flex flex-col gap-2">
            <select
                value={value}
                disabled={disabled}
                onChange={(e) => setValue(e.target.value)}
                className="h-9 w-full min-w-0 rounded-lg border border-black/10 bg-white/80 px-2 text-sm outline-none dark:border-white/10 dark:bg-white/5 dark:text-zinc-100"
            >
                <option value="">{placeholder}</option>
                {options.map((s) => (
                    <option key={s.login} value={s.login}>
                        {staffDisplayName(s)}
                    </option>
                ))}
            </select>
            <button
                type="button"
                disabled={disabled || !value}
                onClick={() => {
                    if (!value) return
                    onAdd(value)
                    setValue("")
                }}
                className="h-9 w-full rounded-lg border border-rose-500/40 px-3 text-sm text-rose-600 transition hover:bg-rose-500/10 disabled:opacity-50 dark:text-rose-400"
            >
                {addLabel}
            </button>
        </div>
    )
}

/** Inline picker to choose a replacement staff member of the same role. */
export function ReplaceDialog({
    member,
    options,
    busy,
    onClose,
    onConfirm,
}: {
    member: VenueShiftMember
    options: VenueShiftStaff[]
    busy: boolean
    onClose: () => void
    onConfirm: (newLogin: string) => Promise<void>
}) {
    const t = useTranslation()
    const v = t.venue
    const [value, setValue] = useState("")

    return (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/5 p-3 text-sm">
            <p className="font-medium text-zinc-800 dark:text-zinc-100">
                {v.shiftReplaceTitle}: <span className="text-zinc-600 dark:text-zinc-300">{memberDisplayName(member)}</span>
            </p>
            {options.length === 0 ? (
                <p className="mt-2 text-xs text-zinc-500">{v.shiftAvailableStaffEmpty}</p>
            ) : (
                <div className="mt-2 flex items-center gap-2">
                    <select
                        value={value}
                        disabled={busy}
                        onChange={(e) => setValue(e.target.value)}
                        className="h-9 flex-1 rounded-lg border border-black/10 bg-white/80 px-2 text-sm outline-none dark:border-white/10 dark:bg-white/5 dark:text-zinc-100"
                    >
                        <option value="">{v.shiftAddMemberPlaceholder}</option>
                        {options.map((s) => (
                            <option key={s.login} value={s.login}>
                                {staffDisplayName(s)}
                            </option>
                        ))}
                    </select>
                </div>
            )}
            <div className="mt-2 flex flex-wrap justify-end gap-2">
                <button
                    type="button"
                    disabled={busy}
                    onClick={onClose}
                    className="rounded-xl border border-black/15 px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-black/[0.04] disabled:opacity-50 dark:border-sushiboss-ash/25 dark:text-sushiboss-dust dark:hover:bg-white/[0.06]"
                >
                    {v.shiftCancel}
                </button>
                <button
                    type="button"
                    disabled={busy || !value}
                    onClick={() => void onConfirm(value)}
                    className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-500 disabled:opacity-50"
                >
                    {v.shiftReplaceButton}
                </button>
            </div>
        </div>
    )
}
