"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import clsx from "clsx"
import { Check, ChevronDown } from "lucide-react"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { type Locale } from "@/lib/i18n"
import { type LanguageOption } from "@/lib/profile/setupOptions"

export type ProfileSetupValues = {
    phone: string
    age: string
    note: string
    language: Locale
    zoneId: string
}

type Props = {
    open: boolean
    initialValues: ProfileSetupValues
    languageOptions: LanguageOption[]
    timezoneOptions: string[]
    onSkip: () => void
    onFinish: (values: ProfileSetupValues) => void
    onSetupMfa?: () => void
}

export function ProfileSetupWizard({
    open,
    initialValues,
    languageOptions,
    timezoneOptions,
    onSkip,
    onFinish,
    onSetupMfa,
}: Props) {
    const t = useTranslation()
    const [step, setStep] = useState(0)
    const [values, setValues] = useState<ProfileSetupValues>(initialValues)
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        if (!open) return
        setStep(0)
        setValues(initialValues)
    }, [open, initialValues])

    const summary = useMemo(() => {
        const languageLabel = languageOptions.find((l) => l.id === values.language)?.label || values.language
        const zone = values.zoneId || "UTC"
        const notePreview =
            values.note.length > 40 ? values.note.slice(0, 40) + "…" : values.note || "—"
        return {
            languageLabel,
            zone,
            notePreview,
        }
    }, [languageOptions, values])

    if (!open || !mounted) return null

    return createPortal(
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/90 backdrop-blur-sm animate-fadeIn" aria-hidden />
            <div className="relative w-full max-w-lg rounded-2xl border border-black/10 bg-zinc-100 p-6 shadow-2xl animate-scaleIn dark:border-sushiboss-ash/20 dark:bg-[#0f1612]">
                <div className="flex items-center justify-between mb-4">
                    <div className="text-sm font-semibold text-zinc-900 dark:text-sushiboss-dust">{t.auth.profileSetup} ({step + 1}/4)</div>
                    <button
                        className="text-sm opacity-80 hover:opacity-100 text-zinc-700 dark:text-sushiboss-ash"
                        onClick={onSkip}
                    >
                        {t.common.skip}
                    </button>
                </div>

                {step === 0 && (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm mb-1">{t.auth.phone}</label>
                            <input
                                value={values.phone}
                                onChange={(e) => setValues((prev) => ({ ...prev, phone: e.target.value }))}
                                className="w-full h-11 rounded-2xl border px-3 bg-white/90 dark:bg-white/5 border-black/10 dark:border-white/10 outline-none"
                                placeholder="+380XXXXXXXXX"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm mb-1">{t.auth.language}</label>
                                <LanguageSelect
                                    options={languageOptions}
                                    value={values.language}
                                    onChange={(language) => setValues((prev) => ({ ...prev, language }))}
                                />
                            </div>
                            <div>
                                <label className="block text-sm mb-1">{t.auth.timezone}</label>
                                <TimezoneSelect
                                    options={timezoneOptions}
                                    value={values.zoneId}
                                    onChange={(zoneId) => setValues((prev) => ({ ...prev, zoneId }))}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {step === 1 && (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm mb-1">{t.auth.age}</label>
                            <input
                                type="number"
                                min={0}
                                value={values.age}
                                onChange={(e) => setValues((prev) => ({ ...prev, age: e.target.value }))}
                                className="w-full h-11 rounded-2xl border px-3 bg-white/90 dark:bg-white/5 border-black/10 dark:border-white/10 outline-none"
                                placeholder={t.auth.agePlaceholder}
                            />
                        </div>
                        <div>
                            <label className="block text-sm mb-1">{t.auth.note}</label>
                            <textarea
                                rows={4}
                                value={values.note}
                                onChange={(e) => setValues((prev) => ({ ...prev, note: e.target.value }))}
                                className="w-full rounded-2xl border px-3 py-2 bg-white/90 dark:bg-white/5 border-black/10 dark:border-white/10 outline-none resize-y"
                                placeholder={t.auth.notePlaceholder}
                            />
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-4">
                        <div className="text-sm text-zinc-700 dark:text-zinc-300">
                            {t.auth.reviewData}
                        </div>
                        <ul className="text-sm list-disc pl-5 space-y-1">
                            <li>{t.auth.phone}: {values.phone || "—"}</li>
                            <li>{t.auth.language}: {summary.languageLabel}</li>
                            <li>{t.auth.timezone}: {summary.zone}</li>
                            <li>{t.auth.age}: {values.age || "—"}</li>
                            <li>{t.auth.note}: {summary.notePreview}</li>
                        </ul>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-4">
                        <div className="text-sm text-zinc-700 dark:text-zinc-300">
                            {t.auth.mfaSetupStepDescription}
                        </div>
                        <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white/90 dark:bg-white/5 p-4">
                            <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                {t.auth.mfaSetupStepTitle}
                            </div>
                        </div>
                    </div>
                )}

                <div className="mt-5 flex items-center justify-between">
                    <button
                        disabled={step === 0}
                        onClick={() => setStep((prev) => Math.max(0, prev - 1))}
                        className="px-4 h-10 rounded-xl bg-zinc-200/70 dark:bg-white/10 hover:opacity-90 disabled:opacity-50"
                    >
                        {t.common.back}
                    </button>
                    {step < 3 ? (
                        <button
                            onClick={() => setStep((prev) => Math.min(3, prev + 1))}
                            className="btn-primary px-4 h-10 rounded-xl"
                        >
                            {t.common.next}
                        </button>
                    ) : (
                        <button
                            onClick={() => {
                                onFinish(values)
                                onSetupMfa?.()
                            }}
                            className="btn-primary px-4 h-10 rounded-xl"
                        >
                            {t.auth.mfaSetupNow}
                        </button>
                    )}
                </div>
            </div>
        </div>,
        document.body
    )
}

function LanguageSelect({
    options,
    value,
    onChange,
}: {
    options: LanguageOption[]
    value: Locale
    onChange: (v: Locale) => void
}) {
    const [open, setOpen] = useState(false)
    const ref = useRef<HTMLDivElement | null>(null)

    useEffect(() => {
        const onDoc = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
        }
        const onEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false)
        }
        document.addEventListener("mousedown", onDoc)
        document.addEventListener("keydown", onEsc)
        return () => {
            document.removeEventListener("mousedown", onDoc)
            document.removeEventListener("keydown", onEsc)
        }
    }, [])

    const sel = options.find((o) => o.id === value) ?? options[0]

    return (
        <div className="relative w-full" ref={ref}>
            <button
                type="button"
                className="h-11 w-full rounded-2xl border border-black/10 dark:border-white/10 bg-white/90 dark:bg-white/5 backdrop-blur px-3 text-left flex items-center justify-between hover:bg-white/95 dark:hover:bg-white/10 transition"
                onClick={() => setOpen((v) => !v)}
                aria-haspopup="listbox"
                aria-expanded={open}
            >
                <span className="font-medium mb-0.5 text-zinc-900 dark:text-zinc-100">{sel.label}</span>
                <ChevronDown size={16} className="opacity-70" />
            </button>

            {open && (
                <div
                    role="listbox"
                    className="absolute z-50 mt-2 w-full overflow-hidden rounded-2xl border border-black/10 dark:border-white/10 bg-white/95 dark:bg-zinc-900/95 backdrop-blur shadow-2xl"
                >
                    {options.map((o) => {
                        const active = o.id === value
                        return (
                            <button
                                key={o.id}
                                type="button"
                                role="option"
                                aria-selected={active}
                                onClick={() => {
                                    onChange(o.id)
                                    setOpen(false)
                                }}
                                className={clsx(
                                    "relative w-full text-left transition rounded-xl flex items-center py-2 pr-3",
                                    active
                                        ? "pl-8 border border-black/10 dark:border-white/10 bg-white/80 dark:bg-white/10 backdrop-blur shadow-sm"
                                        : "pl-3 hover:bg-black/5 dark:hover:bg-white/10"
                                )}
                            >
                                {active && (
                                    <span className="absolute left-2 top-1/2 -translate-y-1/2 grid place-items-center w-5 h-5 text-zinc-900 dark:text-zinc-100">
                                        <Check size={16} />
                                    </span>
                                )}
                                <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{o.label}</div>
                            </button>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

function TimezoneSelect({
    options,
    value,
    onChange,
}: {
    options: string[]
    value: string
    onChange: (v: string) => void
}) {
    const [open, setOpen] = useState(false)
    const ref = useRef<HTMLDivElement | null>(null)

    useEffect(() => {
        const onDoc = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
        }
        const onEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false)
        }
        document.addEventListener("mousedown", onDoc)
        document.addEventListener("keydown", onEsc)
        return () => {
            document.removeEventListener("mousedown", onDoc)
            document.removeEventListener("keydown", onEsc)
        }
    }, [])

    const formatOffsetLabel = (tz: string): string => {
        try {
            const now = new Date()
            const toMinutes = (s: string) => {
                const [h, m] = s.split(":").map((x) => parseInt(x, 10))
                return (h % 24) * 60 + (m || 0)
            }

            const utcTime = new Intl.DateTimeFormat("en-US", {
                timeZone: "UTC",
                hour12: false,
                hour: "2-digit",
                minute: "2-digit",
            }).formatToParts(now)
            const localTime = new Intl.DateTimeFormat("en-US", {
                timeZone: tz,
                hour12: false,
                hour: "2-digit",
                minute: "2-digit",
            }).formatToParts(now)

            const utc = `${utcTime.find((p) => p.type === "hour")?.value || "00"}:${utcTime.find((p) => p.type === "minute")?.value || "00"}`
            const local = `${localTime.find((p) => p.type === "hour")?.value || "00"}:${localTime.find((p) => p.type === "minute")?.value || "00"}`
            const diff = toMinutes(local) - toMinutes(utc)
            const sign = diff >= 0 ? "+" : "-"
            const abs = Math.abs(diff)
            const hours = Math.floor(abs / 60)
            const mins = abs % 60
            return `UTC${sign}${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`
        } catch {
            return "UTC"
        }
    }

    const sel = value || "UTC"
    const label = `${sel} (${formatOffsetLabel(sel)})`

    return (
        <div className="relative w-full" ref={ref}>
            <button
                type="button"
                className="h-11 w-full rounded-2xl border border-black/10 dark:border-white/10 bg-white/90 dark:bg-white/5 backdrop-blur px-3 text-left flex items-center justify-between hover:bg-white/95 dark:hover:bg-white/10 transition"
                onClick={() => setOpen((v) => !v)}
                aria-haspopup="listbox"
                aria-expanded={open}
            >
                <span className="font-medium mb-0.5 text-zinc-900 dark:text-zinc-100 truncate">{label}</span>
                <ChevronDown size={16} className="opacity-70" />
            </button>

            {open && (
                <div
                    role="listbox"
                    className="absolute z-50 mt-2 w-full max-h-64 overflow-auto rounded-2xl border border-black/10 dark:border-white/10 bg-white/95 dark:bg-zinc-900/95 backdrop-blur shadow-2xl"
                >
                    {options.map((o) => {
                        const active = o === value
                        const labelText = `${o} (${formatOffsetLabel(o)})`
                        return (
                            <button
                                key={o}
                                type="button"
                                role="option"
                                aria-selected={active}
                                onClick={() => {
                                    onChange(o)
                                    setOpen(false)
                                }}
                                className={clsx(
                                    "relative w-full text-left transition rounded-xl flex items-center py-2 pr-3",
                                    active
                                        ? "pl-8 border border-black/10 dark:border-white/10 bg-white/80 dark:bg-white/10 backdrop-blur shadow-sm"
                                        : "pl-3 hover:bg-black/5 dark:hover:bg-white/10"
                                )}
                            >
                                {active && (
                                    <span className="absolute left-2 top-1/2 -translate-y-1/2 grid place-items-center w-5 h-5 text-zinc-900 dark:text-zinc-100">
                                        <Check size={16} />
                                    </span>
                                )}
                                <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                    {labelText}
                                </div>
                            </button>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
