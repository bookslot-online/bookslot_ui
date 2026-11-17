"use client"

import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from "@headlessui/react"
import { AnimatePresence, motion } from "framer-motion"
import { Check, Monitor, Moon, Sun, X } from "lucide-react"
import clsx from "clsx"
import { useTranslation } from "@/lib/i18n/useTranslation"

export type AppThemeId = "system" | "dark" | "light"

export type ThemeOption = {
    id: AppThemeId
    label: string
    icon: typeof Monitor
}

interface ThemePickerModalProps {
    open: boolean
    onClose: () => void
    selectedTheme: AppThemeId
    options: ThemeOption[]
    title: string
    onSelectTheme: (theme: AppThemeId) => void
}

const THEME_TRANSITION_MS = 480

function applyThemeWithTransition(themeId: AppThemeId, onSelectTheme: (theme: AppThemeId) => void) {
    const root = document.documentElement
    root.classList.add("theme-changing")
    onSelectTheme(themeId)
    window.setTimeout(() => root.classList.remove("theme-changing"), THEME_TRANSITION_MS)
}

export function ThemePickerModal({
    open,
    onClose,
    selectedTheme,
    options,
    title,
    onSelectTheme,
}: ThemePickerModalProps) {
    const t = useTranslation()
    const selected = options.find(opt => opt.id === selectedTheme)

    return (
        <Dialog open={open} onClose={() => {}} className="relative z-[150]">
            <DialogBackdrop className="fixed inset-0 bg-black/70 backdrop-blur-sm dark:bg-black/70" />
            <div className="fixed inset-0 flex items-center justify-center p-4">
                <DialogPanel className="flex max-h-[min(90dvh,640px)] w-full max-w-md flex-col rounded-2xl border border-black/10 bg-white/95 text-zinc-900 shadow-2xl shadow-black/15 backdrop-blur-xl dark:border-sushiboss-ash/20 dark:bg-sushiboss-onyx/95 dark:text-sushiboss-dust dark:shadow-black/50">
                    <div className="flex shrink-0 items-start justify-between gap-4 border-b border-black/10 p-6 pb-4 dark:border-sushiboss-ash/10">
                        <DialogTitle className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-sushiboss-dust">
                            {title}:{" "}
                            <motion.span
                                key={selectedTheme}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.22, ease: [0.25, 0.46, 0.45, 0.94] }}
                                className="inline-block text-zinc-500 dark:text-sushiboss-ash"
                            >
                                {selected?.label ?? selectedTheme}
                            </motion.span>
                        </DialogTitle>
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg p-2 text-zinc-500 transition hover:bg-black/5 hover:text-zinc-900 dark:text-sushiboss-ash dark:hover:bg-white/5 dark:hover:text-sushiboss-dust"
                            aria-label={t.common.close}
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain px-6 py-5">
                        {options.map(opt => {
                            const active = selectedTheme === opt.id
                            const Icon = opt.icon
                            return (
                                <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => {
                                        if (active) return
                                        applyThemeWithTransition(opt.id, onSelectTheme)
                                    }}
                                    className={clsx(
                                        "relative flex w-full items-center gap-3 overflow-hidden rounded-xl border px-3 py-2.5 text-left text-sm transition-colors duration-300",
                                        active
                                            ? "border-sushiboss-brown/60 text-zinc-900 dark:text-sushiboss-dust"
                                            : "border-black/10 bg-black/[0.03] text-zinc-800 hover:border-black/20 dark:border-sushiboss-ash/15 dark:bg-white/[0.03] dark:text-sushiboss-dust/90 dark:hover:border-sushiboss-ash/30"
                                    )}
                                    aria-pressed={active}
                                >
                                    {active ? (
                                        <motion.span
                                            layoutId="theme-picker-active-bg"
                                            className="absolute inset-0 rounded-xl bg-sushiboss-brown/15"
                                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                                            aria-hidden
                                        />
                                    ) : null}
                                    <span className="relative z-[1] grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-black/[0.04] dark:bg-white/[0.06]">
                                        <motion.span
                                            animate={active ? { scale: 1.08, rotate: 0 } : { scale: 1, rotate: 0 }}
                                            transition={{ type: "spring", stiffness: 380, damping: 22 }}
                                            className="grid place-items-center"
                                        >
                                            <Icon
                                                size={18}
                                                className="text-sushiboss-brown dark:text-sushiboss-dust"
                                                aria-hidden
                                            />
                                        </motion.span>
                                    </span>
                                    <span className="relative z-[1] flex-1">{opt.label}</span>
                                    <AnimatePresence mode="wait">
                                        {active ? (
                                            <motion.span
                                                key="check"
                                                initial={{ opacity: 0, scale: 0.5 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.5 }}
                                                transition={{ duration: 0.18 }}
                                                className="relative z-[1]"
                                            >
                                                <Check size={16} className="opacity-90" aria-hidden />
                                            </motion.span>
                                        ) : null}
                                    </AnimatePresence>
                                </button>
                            )
                        })}
                    </div>
                </DialogPanel>
            </div>
        </Dialog>
    )
}
