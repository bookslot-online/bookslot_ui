"use client"

import Link from "next/link"
import { useState } from "react"
import { ExternalLink, MapPin, Navigation } from "lucide-react"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { useStaticPagesLocale } from "@/lib/i18n/useStaticPagesLocale"
import { CategoryRail, type CategoryId } from "@/components/sushiboss/CategoryRail"
import { CZECH_SHOP_CITY_IDS, getBranchesForCity } from "@/lib/sushiboss/shopLocations"

function makeGoogleMapsLink(line: string): string {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(line)}`
}

function makeAppleMapsLink(line: string, lat?: number, lon?: number, appleMapsUrl?: string): string {
    if (appleMapsUrl) return appleMapsUrl
    if (lat != null && lon != null) {
        return `https://maps.apple.com/?ll=${lat},${lon}&q=${encodeURIComponent(line)}`
    }
    return `https://maps.apple.com/?q=${encodeURIComponent(line)}`
}

export default function StoresPage() {
    const t = useTranslation()
    const [category, setCategory] = useState<CategoryId>("sets")
    const locale = useStaticPagesLocale()
    const labels = {
        ru: {
            badge: "Адреса заведений",
            title: "Загляните в Sushiboss",
            subtitle: "Премиальный сервис, фирменные сеты и удобный самовывоз в стиле Sushiboss.",
            openGoogle: "Открыть в Google Maps",
            openApple: "Открыть в Apple Maps",
            call: "Позвонить",
            back: "Вернуться в меню",
        },
        uk: {
            badge: "Адреси закладів",
            title: "Завітайте в Sushiboss",
            subtitle: "Преміальний сервіс, фірмові сети та комфортний самовивіз у стилі Sushiboss.",
            openGoogle: "Відкрити у Google Maps",
            openApple: "Відкрити в Apple Maps",
            call: "Зателефонувати",
            back: "Повернутися в меню",
        },
        cs: {
            badge: "Adresy obchodů",
            title: "Navštivte Sushiboss",
            subtitle: "Prémiový servis, signature sety a pohodlný osobní odběr ve stylu Sushiboss.",
            openGoogle: "Otevřít v Google Maps",
            openApple: "Otevřít v Apple Maps",
            call: "Zavolat",
            back: "Zpět do menu",
        },
        en: {
            badge: "Store addresses",
            title: "Visit Sushiboss",
            subtitle: "Premium service, signature sets, and comfortable pickup in true Sushiboss style.",
            openGoogle: "Open in Google Maps",
            openApple: "Open in Apple Maps",
            call: "Call",
            back: "Back to menu",
        },
        pl: {
            badge: "Adresy lokali",
            title: "Odwiedź Sushiboss",
            subtitle: "Premium serwis, signature sety i wygodny odbiór osobisty w prawdziwym stylu Sushiboss.",
            openGoogle: "Otwórz w Google Maps",
            openApple: "Otwórz w Apple Maps",
            call: "Zadzwoń",
            back: "Wróć do menu",
        },
    } as const
    const l =
        locale === "uk" || locale === "ru" || locale === "cs" || locale === "pl"
            ? labels[locale]
            : labels.en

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
                        <div
                            className="pointer-events-none absolute inset-0 opacity-[0.13] dark:opacity-[0.22]"
                            style={{
                                backgroundImage: 'url("/images/bg/cloud_type2.png"), url("/images/bg/cloud_type2.png")',
                                backgroundRepeat: "no-repeat, no-repeat",
                                backgroundPosition: "12% 22%, 85% 72%",
                                backgroundSize: "300px auto, 340px auto",
                            }}
                            aria-hidden
                        />

                        <section className="relative mx-auto max-w-6xl rounded-3xl border border-black/10 bg-white/65 p-5 shadow-[0_24px_80px_-34px_rgba(0,0,0,0.35)] backdrop-blur-xl dark:border-sushiboss-ash/20 dark:bg-[#0f1612]/75 dark:shadow-[0_32px_100px_-42px_rgba(0,0,0,0.85)] sm:p-7">
                <p className="inline-flex rounded-full border border-sushiboss-brown/40 bg-sushiboss-brown/12 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-sushiboss-brown dark:text-red-200/90">
                    {l.badge}
                </p>
                <h1 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-sushiboss-dust sm:text-4xl">
                    {l.title}
                </h1>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-sushiboss-ash">
                    {l.subtitle}
                </p>

                <div className="mt-6 grid gap-4">
                    {CZECH_SHOP_CITY_IDS.flatMap(cityId =>
                        getBranchesForCity(cityId).map(store => {
                        return (
                        <article
                            key={store.id}
                            className="rounded-2xl border border-black/10 bg-zinc-100/75 p-4 shadow-sm dark:border-sushiboss-ash/20 dark:bg-[#0d1410]"
                        >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-xs uppercase tracking-[0.14em] text-zinc-500 dark:text-sushiboss-ash/80">
                                        Praha
                                    </p>
                                    <h2 className="mt-1 text-lg font-semibold text-zinc-900 dark:text-sushiboss-dust">
                                        {store.addressShort}
                                    </h2>
                                    <p className="mt-2 flex items-start gap-2 text-sm text-zinc-700 dark:text-sushiboss-ash">
                                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sushiboss-brown dark:text-red-200/90" />
                                        <span>{store.addressLine}</span>
                                    </p>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    <a
                                        href={makeGoogleMapsLink(store.addressLine)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex h-10 items-center gap-2 rounded-xl border border-black/10 bg-white/80 px-3 text-sm font-medium text-zinc-900 transition hover:bg-white dark:border-sushiboss-ash/25 dark:bg-black/35 dark:text-sushiboss-dust"
                                    >
                                        <Navigation className="h-4 w-4" />
                                        {l.openGoogle}
                                        <ExternalLink className="h-3.5 w-3.5 opacity-70" />
                                    </a>
                                    <a
                                        href={makeAppleMapsLink(store.addressLine, store.lat, store.lon, store.appleMapsUrl)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex h-10 items-center gap-2 rounded-xl border border-black/10 bg-white/80 px-3 text-sm font-medium text-zinc-900 transition hover:bg-white dark:border-sushiboss-ash/25 dark:bg-black/35 dark:text-sushiboss-dust"
                                    >
                                        <Navigation className="h-4 w-4" />
                                        {l.openApple}
                                        <ExternalLink className="h-3.5 w-3.5 opacity-70" />
                                    </a>
                                    <a
                                        href={`tel:${store.phoneE164}`}
                                        className="btn-primary inline-flex h-10 items-center rounded-xl px-4 text-sm font-semibold"
                                    >
                                        {l.call}
                                    </a>
                                </div>
                            </div>
                        </article>
                        )
                    })
                )}
                </div>

                <div className="mt-6 border-t border-black/10 pt-4 dark:border-sushiboss-ash/15">
                    <Link href="/shop/sets" className="text-sm font-medium text-sushiboss-brown hover:underline dark:text-red-200/90">
                        {l.back}
                    </Link>
                </div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    )
}
