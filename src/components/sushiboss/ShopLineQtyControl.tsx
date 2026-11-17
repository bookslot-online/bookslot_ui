"use client"

import { Minus, Plus } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

const fastTween = { type: "tween" as const, duration: 0.14, ease: [0.25, 0.46, 0.45, 0.94] as const }

type Props = {
    quantity: number
    addLabel: string
    onAdd: () => void
    onIncrement: () => void
    onDecrement: () => void
    /** Shown to the right of the stepper (e.g. «Прибрати») when quantity ≥ 1 */
    removeLabel?: string
    onRemove?: () => void
    className?: string
}

/** Pill stepper + optional remove — matches storefront dark card styling */
export function ShopLineQtyControl({
    quantity,
    addLabel,
    onAdd,
    onIncrement,
    onDecrement,
    removeLabel,
    onRemove,
    className = "",
}: Props) {
    const showRemove = quantity >= 1 && removeLabel && onRemove

    return (
        <div className={`relative z-10 flex min-h-[2.5rem] min-w-0 flex-wrap items-center gap-2 ${className}`}>
            <AnimatePresence mode="wait" initial={false}>
                {quantity < 1 ? (
                    <motion.div
                        key="add"
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={fastTween}
                        className="shrink-0"
                    >
                        <button
                            type="button"
                            onClick={e => {
                                e.preventDefault()
                                e.stopPropagation()
                                onAdd()
                            }}
                            className="touch-manipulation min-h-11 rounded-xl border border-sushiboss-brown/45 bg-sushiboss-brown/20 px-5 py-2.5 text-sm font-medium text-sushiboss-brown shadow-sm transition hover:bg-sushiboss-brown/30 active:scale-[0.96] dark:border-sushiboss-brown/50 dark:bg-[#1f1416] dark:text-sushiboss-dust dark:hover:bg-[#2a181c] sm:min-h-0 sm:px-4 sm:py-2"
                        >
                            {addLabel}
                        </button>
                    </motion.div>
                ) : (
                    <motion.div
                        key="stepper"
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={fastTween}
                        className="flex min-w-0 w-full max-w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-start"
                    >
                        <div className="flex h-11 min-w-[8.25rem] items-center justify-between gap-0.5 rounded-full border-2 border-sushiboss-brown/30 bg-sushiboss-brown/[0.08] px-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] dark:border-red-500/50 dark:bg-[#2a1214] dark:shadow-inner sm:h-10 sm:min-w-[7.5rem]">
                            <button
                                type="button"
                                onClick={e => {
                                    e.preventDefault()
                                    e.stopPropagation()
                                    onDecrement()
                                }}
                                className="touch-manipulation grid h-10 w-10 shrink-0 place-items-center rounded-full text-sushiboss-brown transition active:scale-[0.88] active:bg-sushiboss-brown/15 active:duration-75 [@media(hover:hover)]:hover:bg-sushiboss-brown/10 [@media(hover:hover)]:active:scale-100 [@media(hover:hover)]:active:bg-transparent dark:text-zinc-200 dark:active:bg-white/10 dark:[@media(hover:hover)]:hover:bg-white/10 dark:[@media(hover:hover)]:active:bg-transparent sm:h-9 sm:w-9 [-webkit-tap-highlight-color:transparent]"
                                aria-label="−"
                            >
                                <Minus size={18} strokeWidth={2.25} className="text-current" />
                            </button>
                            <span className="min-w-[1.75rem] text-center text-sm font-semibold tabular-nums text-sushiboss-chestnut dark:text-zinc-100">
                                {quantity}
                            </span>
                            <button
                                type="button"
                                onClick={e => {
                                    e.preventDefault()
                                    e.stopPropagation()
                                    onIncrement()
                                }}
                                className="touch-manipulation grid h-10 w-10 shrink-0 place-items-center rounded-full text-sushiboss-brown transition active:scale-[0.88] active:bg-sushiboss-brown/15 active:duration-75 [@media(hover:hover)]:hover:bg-sushiboss-brown/10 [@media(hover:hover)]:active:scale-100 [@media(hover:hover)]:active:bg-transparent dark:text-zinc-200 dark:active:bg-white/10 dark:[@media(hover:hover)]:hover:bg-white/10 dark:[@media(hover:hover)]:active:bg-transparent sm:h-9 sm:w-9 [-webkit-tap-highlight-color:transparent]"
                                aria-label="+"
                            >
                                <Plus size={18} strokeWidth={2.25} className="text-current" />
                            </button>
                        </div>
                        {showRemove ? (
                            <button
                                type="button"
                                onClick={e => {
                                    e.preventDefault()
                                    e.stopPropagation()
                                    onRemove?.()
                                }}
                                className="shrink-0 text-sm font-medium text-rose-500 transition hover:text-rose-400 dark:text-rose-400 dark:hover:text-rose-300"
                            >
                                {removeLabel}
                            </button>
                        ) : null}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
