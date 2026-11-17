"use client"

import { useMemo, useState } from "react"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { useStaticPagesLocale } from "@/lib/i18n/useStaticPagesLocale"
import { CategoryRail, type CategoryId } from "@/components/sushiboss/CategoryRail"
import { getStaticPages } from "@/lib/i18n/translations/staticPages"

const FORM_URL =
    "https://docs.google.com/forms/d/e/1FAIpQLSdWB3euHok5DGkYMuR8PmX6YiPVUEq-BCDzhaC-6JsWvTawaw/viewform"

export default function FranchisePage() {
    const t = useTranslation()
    const [category, setCategory] = useState<CategoryId>("sets")
    const locale = useStaticPagesLocale()
    const copy = useMemo(() => getStaticPages(locale).franchise, [locale])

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
                            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-sushiboss-dust sm:text-4xl">
                                {copy.pageTitle}
                            </h1>

                            <div className="mt-6 space-y-3 text-sm leading-relaxed text-zinc-700 dark:text-sushiboss-ash">
                                {copy.intro.map(p => (
                                    <p key={p}>{p}</p>
                                ))}
                            </div>

                            <h2 className="mt-7 text-xl font-semibold text-zinc-900 dark:text-sushiboss-dust">
                                {copy.whatYouGetTitle}
                            </h2>
                            <ul className="mt-3 list-disc space-y-2 pl-6 text-sm leading-relaxed text-zinc-700 dark:text-sushiboss-ash">
                                {copy.whatYouGetItems.map(item => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                            <p className="mt-4 text-sm leading-relaxed text-zinc-700 dark:text-sushiboss-ash">{copy.managerNote}</p>

                            <h2 className="mt-8 text-xl font-semibold text-zinc-900 dark:text-sushiboss-dust">{copy.aboutTitle}</h2>
                            <div className="mt-3 space-y-3 text-sm leading-relaxed text-zinc-700 dark:text-sushiboss-ash">
                                {copy.aboutBody.map(p => (
                                    <p key={p}>{p}</p>
                                ))}
                            </div>

                            {copy.benefits.length > 0 ? (
                                <>
                                    <h2 className="mt-8 text-xl font-semibold text-zinc-900 dark:text-sushiboss-dust">
                                        {copy.benefitsTitle}
                                    </h2>
                                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                                        {copy.benefits.map(benefit => (
                                            <article
                                                key={benefit.title}
                                                className="rounded-2xl border border-black/10 bg-white/50 p-4 dark:border-sushiboss-ash/20 dark:bg-black/20"
                                            >
                                                <h3 className="text-base font-semibold text-zinc-900 dark:text-sushiboss-dust">
                                                    {benefit.title}
                                                </h3>
                                                <p className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-sushiboss-ash">
                                                    {benefit.text}
                                                </p>
                                            </article>
                                        ))}
                                    </div>
                                </>
                            ) : null}

                            {copy.phases.length > 0 ? (
                                <>
                                    <h2 className="mt-8 text-xl font-semibold text-zinc-900 dark:text-sushiboss-dust">
                                        {copy.phasesTitle}
                                    </h2>
                                    <ol className="mt-3 list-decimal space-y-2 pl-6 text-sm leading-relaxed text-zinc-700 dark:text-sushiboss-ash">
                                        {copy.phases.map(step => (
                                            <li key={step}>{step}</li>
                                        ))}
                                    </ol>
                                </>
                            ) : null}

                            <div className="mt-9 rounded-2xl border border-black/10 bg-white/60 p-5 dark:border-sushiboss-ash/20 dark:bg-black/20">
                                <h2 className="text-lg font-semibold text-zinc-900 dark:text-sushiboss-dust">{copy.formTitle}</h2>
                                <p className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-sushiboss-ash">{copy.formDescription}</p>
                                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                    <input
                                        type="text"
                                        placeholder={copy.fields.name}
                                        readOnly
                                        className="h-11 rounded-xl border border-black/10 bg-white/70 px-3 text-sm text-zinc-700 outline-none dark:border-sushiboss-ash/20 dark:bg-black/30 dark:text-sushiboss-ash"
                                    />
                                    <input
                                        type="text"
                                        placeholder={copy.fields.phone}
                                        readOnly
                                        className="h-11 rounded-xl border border-black/10 bg-white/70 px-3 text-sm text-zinc-700 outline-none dark:border-sushiboss-ash/20 dark:bg-black/30 dark:text-sushiboss-ash"
                                    />
                                </div>
                                <a
                                    href={FORM_URL}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-4 inline-flex h-11 items-center justify-center rounded-xl bg-red-600 px-5 text-sm font-semibold text-white transition hover:bg-red-500"
                                >
                                    {copy.fields.submit}
                                </a>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    )
}
