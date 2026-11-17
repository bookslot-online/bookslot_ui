"use client"

import Link from "next/link"
import { SushibossBrandLogo } from "@/components/sushiboss/SushibossBrandLogo"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { useShopCity } from "@/lib/sushiboss/useShopCity"
import { getShopLocationOpeningHours } from "@/lib/sushiboss/shopLocations"
import type { CategoryId } from "@/components/sushiboss/CategoryRail"

function IconInstagram({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
            <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5a4.5 4.5 0 1 1 0 9.001 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zm5.25-.75a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
        </svg>
    )
}

function IconApple({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
            <path d="M16.125 1.125c.02 1.91-1.04 3.7-2.79 4.7-.02 0-2.46-1.44-2.44-4.62 2.5-.18 4.48 1.12 5.23-.08zM19.4 17.6c-.52 1.15-1.08 2.22-1.9 3.22-.99 1.2-1.9 2.03-2.86 2.03-.54 0-1.52-.36-2.5-.35-1.08.02-1.31.35-2.39.37-.98.02-1.73-.88-2.74-2.1-1.5-1.82-2.65-4.6-2.65-7.32 0-2.09.68-3.8 1.9-5.1 1.05-1.1 2.45-1.75 3.85-1.78.72-.01 1.4.26 1.98.26.62 0 1.42-.31 2.39-.26 1.28.05 2.45.7 3.15 1.78-2.8 1.53-2.35 5.5.42 6.57-.35.87-.82 1.74-1.25 2.28z" />
        </svg>
    )
}

function IconGooglePlay({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
            <path fill="currentColor" d="M3 20.5v-17c0-.59.34-1.11.88-1.35L13.2 12 3.88 21.85A1.5 1.5 0 0 1 3 20.5z" />
            <path fill="currentColor" d="m16.8 13.4-3.1 1.8L14.7 12l-1-3.2 3.1 1.8c.5.3.8.85.8 1.4s-.3 1.1-.8 1.4z" opacity="0.85" />
            <path fill="currentColor" d="M14.7 12 6.5 3.2l7.2 4.2 1 4.6z" opacity="0.75" />
            <path fill="currentColor" d="M13.7 16.8 6.5 21l8.2-8.8-1-4.6z" opacity="0.6" />
        </svg>
    )
}

const socialBtnClass =
    "flex h-11 w-11 items-center justify-center rounded-full border border-sushiboss-brown/45 bg-sushiboss-brown/15 text-sushiboss-brown transition hover:border-sushiboss-brown/70 hover:bg-sushiboss-brown/30 dark:border-sushiboss-brown/35 dark:bg-sushiboss-brown/15 dark:text-sushiboss-dust"

const linkClass =
    "text-zinc-600 transition hover:text-sushiboss-brown dark:text-sushiboss-ash dark:hover:text-sushiboss-dust"

function BrandLogo() {
    return <SushibossBrandLogo className="h-14 sm:h-16" alt="" />
}

export function ShopFooter() {
    const t = useTranslation()
    const f = t.footer
    const { branch } = useShopCity()
    const openingHours = getShopLocationOpeningHours(branch, t.shop)
    const showUaContacts = Boolean(branch.callCenterPhoneDisplay)
    const year = new Date().getFullYear()
    const cr = f.copyright.replace("{year}", String(year))

    const menuOrder: CategoryId[] = ["sets", "fishDogs", "rolls", "sushi", "burgers", "drinks"]

    return (
        <footer className="relative w-full min-w-0 shrink-0 overflow-x-clip border-t border-black/10 bg-zinc-100/95 text-zinc-800 dark:border-sushiboss-ash/15 dark:bg-sushiboss-onyx/95 dark:text-sushiboss-dust">
            <div
                className="luxury-seigaiha pointer-events-none absolute inset-0 hidden opacity-[0.08] dark:opacity-[0.1] md:block"
                aria-hidden
            />
            <div
                className="pointer-events-none absolute inset-0 z-0 hidden opacity-[0.12] dark:opacity-[0.18] md:block"
                style={{
                    backgroundImage: [
                        'url("/images/bg/cloud_type2.png")',
                        'url("/images/bg/cloud_type2.png")',
                        'url("/images/bg/cloud_type2.png")',
                        'url("/images/bg/cloud_type2.png")',
                        'url("/images/bg/cloud_type2.png")',
                    ].join(", "),
                    backgroundRepeat: "no-repeat, no-repeat, no-repeat, no-repeat, no-repeat",
                    backgroundSize: "280px auto, 340px auto, 240px auto, 300px auto, 220px auto",
                    backgroundPosition: "6% 78%, 92% 70%, 24% 22%, 68% 18%, 48% 86%",
                }}
                aria-hidden
            />
            <div className="relative z-10 w-full py-14 pl-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))] sm:pl-6 sm:pr-6 lg:px-10">
                <div className="mx-auto grid max-w-[1600px] gap-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
                    <div className="min-w-0 space-y-4 lg:col-span-3">
                        <div className="flex items-center">
                            <BrandLogo />
                        </div>
                        <p className="text-sm leading-relaxed text-zinc-600 dark:text-sushiboss-ash">{f.tagline}</p>
                        <p className="text-xs leading-relaxed text-zinc-500 dark:text-sushiboss-ash/85">{f.promoLine}</p>
                        <div className="flex flex-wrap gap-3 pt-1" aria-label={f.socialAria}>
                            <a
                                href="https://www.instagram.com/sushiboss.prague"
                                target="_blank"
                                rel="noopener noreferrer"
                                className={socialBtnClass}
                                aria-label={f.socialAria}
                            >
                                <IconInstagram className="h-5 w-5" />
                            </a>
                            <a
                                href="https://apps.apple.com/us/app/id6446981480"
                                target="_blank"
                                rel="noopener noreferrer"
                                className={socialBtnClass}
                                aria-label={f.socialAria}
                            >
                                <IconApple className="h-5 w-5" />
                            </a>
                            <a
                                href="https://play.google.com/store/apps/details?id=com.ithinkers.sushiboss"
                                target="_blank"
                                rel="noopener noreferrer"
                                className={socialBtnClass}
                                aria-label={f.socialAria}
                            >
                                <IconGooglePlay className="h-5 w-5 translate-x-[1px]" />
                            </a>
                        </div>
                    </div>

                    <div className="min-w-0 lg:col-span-2">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sushiboss-brown">{f.openingHoursLabel}</p>
                        {openingHours ? (
                            <div className="mt-3 space-y-1.5 text-sm font-medium text-zinc-800 dark:text-sushiboss-dust">
                                {openingHours.schedule.map(line => (
                                    <p key={line}>{line}</p>
                                ))}
                                {openingHours.notes.map(line => (
                                    <p key={line} className="text-xs font-normal text-zinc-600 dark:text-sushiboss-ash">
                                        {line}
                                    </p>
                                ))}
                            </div>
                        ) : (
                            <p className="mt-3 text-sm font-medium text-zinc-800 dark:text-sushiboss-dust">{f.openingHoursValue}</p>
                        )}
                    </div>

                    <div className="min-w-0 lg:col-span-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sushiboss-brown">{f.infoColumnTitle}</p>
                        <ul className="mt-4 space-y-2 text-sm">
                            {f.infoLinks.map((item, i) => (
                                <li key={`info-${i}-${item.label}`}>
                                    <Link href={item.href} className={linkClass}>
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="min-w-0 lg:col-span-1">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sushiboss-brown">{f.menuColumnTitle}</p>
                        <ul className="mt-4 space-y-2 text-sm">
                            {menuOrder.map(id => (
                                <li key={`menu-${id}`}>
                                    <Link href={`/#${id}`} className={linkClass}>
                                        {t.shop.categories[id]}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="min-w-0 lg:col-span-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sushiboss-brown">{f.contactHeading}</p>
                        <div
                            className="mt-3 rounded-2xl border p-4 text-sm shadow-sm backdrop-blur-xl"
                            style={{
                                backgroundColor: "var(--header-surface)",
                                borderColor: "var(--header-border)",
                            }}
                        >
                            {showUaContacts ? (
                                <>
                                    <a
                                        href={`tel:${branch.callCenterPhoneE164}`}
                                        className="w-fit text-zinc-600 transition hover:text-sushiboss-brown dark:text-sushiboss-ash dark:hover:text-sushiboss-dust"
                                    >
                                        {t.shop.contactCallCenterLabel}: {branch.callCenterPhoneDisplay}
                                    </a>
                                    <div className="mt-3 border-t border-black/10 pt-3 dark:border-sushiboss-ash/15">
                                        <p className="text-zinc-600 dark:text-sushiboss-ash">{branch.addressLine}</p>
                                        <div className="mt-3 flex flex-col gap-3">
                                            <a
                                                href={`tel:${branch.phoneE164}`}
                                                className="w-fit text-zinc-600 transition hover:text-sushiboss-brown dark:text-sushiboss-ash dark:hover:text-sushiboss-dust"
                                            >
                                                {branch.phoneDisplay}
                                            </a>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <p className="text-zinc-600 dark:text-sushiboss-ash">{branch.addressLine}</p>
                                    <div className="mt-3 flex flex-col gap-3">
                                        <a
                                            href={`tel:${branch.phoneE164}`}
                                            className="w-fit text-zinc-600 transition hover:text-sushiboss-brown dark:text-sushiboss-ash dark:hover:text-sushiboss-dust"
                                        >
                                            {branch.phoneDisplay}
                                        </a>
                                    </div>
                                </>
                            )}
                            <a
                                href={`mailto:${branch.email}`}
                                className="mt-3 block w-fit whitespace-nowrap text-sm text-zinc-600 underline decoration-sushiboss-brown/40 underline-offset-4 transition hover:text-sushiboss-brown dark:text-sushiboss-ash dark:hover:text-sushiboss-dust"
                            >
                                {branch.email}
                            </a>
                        </div>
                    </div>
                </div>

                <div className="mx-auto mt-14 max-w-[1600px] border-t border-black/10 pt-8 dark:border-sushiboss-ash/10">
                    <div className="flex items-center justify-end text-sm">
                        <p className="text-xs text-zinc-500 dark:text-sushiboss-ash/75">{cr}</p>
                    </div>
                </div>
            </div>
        </footer>
    )
}
