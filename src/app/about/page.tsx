"use client"

import { useMemo, useState } from "react"
import Image from "next/image"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { useStaticPagesLocale } from "@/lib/i18n/useStaticPagesLocale"
import { CategoryRail, type CategoryId } from "@/components/sushiboss/CategoryRail"
import { getStaticPages } from "@/lib/i18n/translations/staticPages"

export default function AboutPage() {
    const t = useTranslation()
    const [category, setCategory] = useState<CategoryId>("sets")
    const locale = useStaticPagesLocale()
    const copy = useMemo(() => getStaticPages(locale).about, [locale])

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
                            <p className="mt-4 text-sm leading-relaxed text-zinc-700 dark:text-sushiboss-ash">{copy.p1}</p>
                            <p className="mt-3 text-sm leading-relaxed text-zinc-700 dark:text-sushiboss-ash">{copy.p2}</p>
                            <p className="mt-3 text-sm font-semibold leading-relaxed text-zinc-900 dark:text-sushiboss-dust">{copy.cityTitle}</p>
                            <p className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-sushiboss-ash">{copy.citySubtitle}</p>

                            <div className="mt-6 grid gap-4 md:grid-cols-2">
                                {/* .jfif often fails Next.js / Sharp optimization — serve as-is */}
                                <div className="relative aspect-video overflow-hidden rounded-2xl border border-black/10 dark:border-sushiboss-ash/20">
                                    <Image
                                        src="/images/about-us/about_us_photo_1.jfif"
                                        alt="SushiBoss kitchen plating"
                                        fill
                                        unoptimized
                                        sizes="(max-width: 768px) 100vw, 50vw"
                                        className="object-cover"
                                    />
                                </div>
                                <div className="relative aspect-video overflow-hidden rounded-2xl border border-black/10 dark:border-sushiboss-ash/20">
                                    <Image
                                        src="/images/about-us/about_us_photo_2.jfif"
                                        alt="SushiBoss kitchen prep"
                                        fill
                                        unoptimized
                                        sizes="(max-width: 768px) 100vw, 50vw"
                                        className="object-cover"
                                    />
                                </div>
                                <div className="relative aspect-video overflow-hidden rounded-2xl border border-black/10 dark:border-sushiboss-ash/20">
                                    <Image
                                        src="/images/about-us/about_us_photo_3.jpg"
                                        alt="SushiBoss Prague team"
                                        fill
                                        sizes="(max-width: 768px) 100vw, 50vw"
                                        className="object-cover"
                                    />
                                </div>
                                <div className="relative aspect-video overflow-hidden rounded-2xl border border-black/10 dark:border-sushiboss-ash/20">
                                    <Image
                                        src="/images/about-us/about_us_photo_4.jpg"
                                        alt="SushiBoss interior"
                                        fill
                                        sizes="(max-width: 768px) 100vw, 50vw"
                                        className="object-cover"
                                    />
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    )
}

