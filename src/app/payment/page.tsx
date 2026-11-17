"use client"

import { useMemo, useState } from "react"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { useStaticPagesLocale } from "@/lib/i18n/useStaticPagesLocale"
import { CategoryRail, type CategoryId } from "@/components/sushiboss/CategoryRail"
import { getStaticPages } from "@/lib/i18n/translations/staticPages"

const bodyText = "text-sm leading-relaxed text-zinc-700 dark:text-sushiboss-ash"

export default function PaymentPage() {
    const t = useTranslation()
    const [category, setCategory] = useState<CategoryId>("sets")
    const locale = useStaticPagesLocale()
    const copy = useMemo(() => getStaticPages(locale).payment, [locale])
    const paymentMethods = useMemo(() => [copy.cash, copy.card, copy.stripe], [copy])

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
                    <div
                        className="hidden shrink-0 border-black/10 dark:border-sushiboss-ash/10 md:block md:w-[4.5rem]"
                        aria-hidden
                    />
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
                            <p className={`mt-3 ${bodyText}`}>{copy.intro}</p>

                            <article className="mt-6 space-y-3">
                                <h2 className="text-base font-semibold text-zinc-900 dark:text-sushiboss-dust">
                                    {copy.available}
                                </h2>
                                <ul className={`list-disc space-y-2 pl-6 ${bodyText}`}>
                                    {paymentMethods.map(item => (
                                        <li key={item}>{item}</li>
                                    ))}
                                </ul>
                            </article>

                            <p className={`mt-6 ${bodyText}`}>{copy.legal}</p>
                            <p className={`mt-4 ${bodyText}`}>
                                {copy.contactLead}{" "}
                                <a
                                    href="tel:+420720510590"
                                    className="font-semibold text-zinc-900 underline underline-offset-2 hover:opacity-80 dark:text-sushiboss-dust"
                                >
                                    +420 720 510 590
                                </a>
                            </p>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    )
}
