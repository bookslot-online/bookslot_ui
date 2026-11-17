"use client"

import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from "@headlessui/react"
import { Check, X } from "lucide-react"
import clsx from "clsx"
import type { Locale } from "@/lib/i18n/types"

interface LanguageOption {
    id: Locale
    label: string
    shortLabel: string
    flag: string
}

interface LanguagePickerModalProps {
    open: boolean
    onClose: () => void
    selectedLocale: Locale
    options: LanguageOption[]
    title: string
    onSelectLocale: (locale: Locale) => void
}

export function LanguagePickerModal({
    open,
    onClose,
    selectedLocale,
    options,
    title,
    onSelectLocale,
}: LanguagePickerModalProps) {
    const selected = options.find((opt) => opt.id === selectedLocale)

    return (
        <Dialog open={open} onClose={onClose} className="relative z-[150]">
            <DialogBackdrop className="fixed inset-0 bg-black/70 backdrop-blur-sm dark:bg-black/70" />
            <div className="fixed inset-0 flex items-center justify-center p-4">
                <DialogPanel className="flex max-h-[min(90dvh,640px)] w-full max-w-md flex-col rounded-2xl border border-black/10 bg-white/95 text-zinc-900 shadow-2xl shadow-black/15 backdrop-blur-xl dark:border-sushiboss-ash/20 dark:bg-sushiboss-onyx/95 dark:text-sushiboss-dust dark:shadow-black/50">
                    <div className="flex shrink-0 items-start justify-between gap-4 border-b border-black/10 p-6 pb-4 dark:border-sushiboss-ash/10">
                        <DialogTitle className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-sushiboss-dust">
                            {title}: <span className="text-zinc-500 dark:text-sushiboss-ash">{selected?.label ?? selectedLocale}</span>
                        </DialogTitle>
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg p-2 text-zinc-500 transition hover:bg-black/5 hover:text-zinc-900 dark:text-sushiboss-ash dark:hover:bg-white/5 dark:hover:text-sushiboss-dust"
                            aria-label={title}
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain px-6 py-5">
                        {options.map((opt) => {
                            const active = selectedLocale === opt.id
                            return (
                                <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => {
                                        onSelectLocale(opt.id)
                                        onClose()
                                    }}
                                    className={clsx(
                                        "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition",
                                        active
                                            ? "border-sushiboss-brown/60 bg-sushiboss-brown/15 text-zinc-900 dark:text-sushiboss-dust"
                                            : "border-black/10 bg-black/[0.03] text-zinc-800 hover:border-black/20 dark:border-sushiboss-ash/15 dark:bg-white/[0.03] dark:text-sushiboss-dust/90 dark:hover:border-sushiboss-ash/30"
                                    )}
                                >
                                    <span className="text-lg leading-none">{opt.flag}</span>
                                    <span className="flex-1">{opt.label}</span>
                                    {active && <Check size={16} className="opacity-90" aria-hidden />}
                                </button>
                            )
                        })}
                    </div>
                </DialogPanel>
            </div>
        </Dialog>
    )
}
