"use client"

import { useMemo, useState } from "react"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { useStaticPagesLocale } from "@/lib/i18n/useStaticPagesLocale"
import { CategoryRail, type CategoryId } from "@/components/sushiboss/CategoryRail"
import { getReturnExchangeCopy } from "@/lib/i18n/translations/returnExchangeContent"

export default function ReturnsExchangePage() {
    const t = useTranslation()
    const [category, setCategory] = useState<CategoryId>("sets")
    const locale = useStaticPagesLocale()
    const copy = useMemo(() => getReturnExchangeCopy(locale), [locale])

    return (
        <div className="relative flex min-h-full w-full flex-1 flex-col">
            <CategoryRail
                mode="desktop"
                categories={t.shop.categories}
                active={category}
                onChange={setCategory}
                linkHrefFor={id => `/shop/${id}`}
            />
            <div className="relative z-10 flex w-full flex-1 flex-col">
                <div className="flex min-h-0 flex-1 flex-col md:flex-row md:items-start">
                    <div className="hidden shrink-0 border-black/10 dark:border-sushiboss-ash/10 md:block md:w-[4.5rem]" aria-hidden />
                    <div className="relative min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10">
                        <div className="border-b border-black/10 pb-3 dark:border-sushiboss-ash/10 md:hidden">
                            <CategoryRail
                                mode="mobile"
                                categories={t.shop.categories}
                                active={category}
                                onChange={setCategory}
                                linkHrefFor={id => `/shop/${id}`}
                            />
                        </div>

                        <section className="relative mx-auto max-w-6xl rounded-3xl border border-black/10 bg-white/65 p-5 shadow-[0_24px_80px_-34px_rgba(0,0,0,0.35)] backdrop-blur-xl dark:border-sushiboss-ash/20 dark:bg-[#0f1612]/75 dark:shadow-[0_32px_100px_-42px_rgba(0,0,0,0.85)] sm:p-7">
                            <p className="inline-flex rounded-full border border-sushiboss-brown/40 bg-sushiboss-brown/12 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-sushiboss-brown dark:text-red-200/90">
                                {copy.badge}
                            </p>
                            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-sushiboss-dust sm:text-4xl">
                                {copy.title}
                            </h1>
                            <div className="mt-6 space-y-5 text-sm leading-relaxed text-zinc-700 dark:text-sushiboss-ash">
                                {copy.paragraphs.map((p, i) => (
                                    <p key={i}>{p}</p>
                                ))}
                                <p className="font-medium text-zinc-900 dark:text-sushiboss-dust">
                                    {copy.requirementsTitle}
                                </p>
                                <ul className="list-disc space-y-2 pl-6">
                                    {copy.requirements.map((item, i) => (
                                        <li key={i}>{item}</li>
                                    ))}
                                </ul>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    )
}
