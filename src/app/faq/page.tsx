"use client"

import Link from "next/link"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { ChevronDown, ArrowLeft } from "lucide-react"
import clsx from "clsx"

export default function FaqPage() {
    const t = useTranslation()

    return (
        <div className="max-w-2xl mx-auto">
            <div className="mb-10">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white mb-4 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden />
                    <span>{t.faq.backToHome}</span>
                </Link>
                <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium tracking-wide heading-gradient">
                        {t.faq.badgeTitle}
                    </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white mb-3">
                    {t.faq.title}
                </h1>
                <p className="text-zinc-600 dark:text-zinc-400 text-base leading-relaxed">
                    {t.faq.subtitle}
                </p>
            </div>

            <ul className="space-y-2 list-none p-0 m-0">
                {t.faq.items.map((item, index) => (
                    <li key={index}>
                        <details
                            className={clsx(
                                "glass group rounded-2xl transition-colors overflow-hidden",
                                "open:ring-1 open:ring-fuchsia-200 dark:open:ring-fuchsia-500/20"
                            )}
                        >
                            <summary
                                className={clsx(
                                    "flex items-center gap-3 cursor-pointer list-none py-4 px-4 sm:px-5",
                                    "text-left font-medium text-zinc-900 dark:text-white",
                                    "hover:bg-white/30 dark:hover:bg-white/5 rounded-2xl",
                                    "select-none [&::-webkit-details-marker]:hidden"
                                )}
                            >
                                <span className="flex-1 pr-2">{item.question}</span>
                                <ChevronDown
                                    className="w-5 h-5 shrink-0 text-zinc-500 dark:text-zinc-400 transition-transform duration-200 group-open:rotate-180"
                                    aria-hidden
                                />
                            </summary>
                            <div
                                className={clsx(
                                    "px-4 sm:px-5 pb-4 pt-0",
                                    "text-zinc-600 dark:text-zinc-400 text-sm sm:text-base leading-relaxed"
                                )}
                            >
                                <p className="m-0">{item.answer}</p>
                            </div>
                        </details>
                    </li>
                ))}
            </ul>

            <p className="mt-10 text-center text-sm text-zinc-500 dark:text-zinc-500">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 heading-gradient hover:underline"
                >
                    <ArrowLeft className="w-4 h-4" aria-hidden />
                    {t.faq.backToHome}
                </Link>
            </p>
        </div>
    )
}
