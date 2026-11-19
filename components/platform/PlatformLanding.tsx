"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { CalendarDays, Mail } from "lucide-react";
import type { AppLocale } from "@/lib/i18n/locales";
import type { PlatformCopy } from "@/lib/i18n/platform-strings";
import { AccountMenu } from "@/components/platform/AccountMenu";
import { HeroSitePreview } from "@/components/platform/HeroSitePreview";
import { NicheMarquee } from "@/components/platform/NicheMarquee";

const COPYRIGHT_YEAR = 2026;
const CONTACT_EMAIL = "hello@bookslot.online";

const SAMPLE_HOST: Partial<Record<AppLocale, string>> = {
  uk: "vashe-imya.bookslot.online",
  ru: "vashe-imya.bookslot.online",
  cs: "vase-jmeno.bookslot.online",
  pl: "vase-jmeno.bookslot.online",
};

function Wordmark({ label }: { label: string }) {
  return (
    <Link
      href="/"
      className="focus-ring inline-flex items-center gap-2.5 rounded-lg text-base font-semibold tracking-tight"
    >
      <span
        className="flex size-9 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)]"
        aria-hidden
      >
        <CalendarDays className="size-4" strokeWidth={1.75} />
      </span>
      {label}
    </Link>
  );
}

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-sm font-semibold">{title}</p>
      <ul className="mt-4 flex flex-col gap-2.5 text-sm text-muted-foreground">{children}</ul>
    </div>
  );
}

export function PlatformLanding({
  copy,
  demoUrl,
  locale,
}: {
  copy: PlatformCopy;
  demoUrl: string;
  locale: AppLocale;
}) {
  const sampleHost = SAMPLE_HOST[locale] ?? "your-name.bookslot.online";
  const audience = copy.niches.slice(0, 8);

  return (
    <div className="auth-mesh min-h-screen" lang={locale}>
      <header className="sticky top-0 z-20 border-b border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--background)_82%,transparent)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-[70rem] items-center justify-between gap-4 px-4 py-4 md:px-8">
          <Wordmark label={copy.brandLabel} />
          <div className="flex items-center gap-2">
            <AccountMenu />
            <Link href="/onboarding" className="btn-primary btn-primary--invite">
              {copy.navCta}
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-[70rem] items-center gap-8 px-4 py-16 md:grid-cols-2 md:px-8 md:py-24">
          <div>
            <p className="section-label">{copy.brandLabel}.online</p>
            <h1 className="mt-4 max-w-xl text-[2rem] font-semibold leading-[1.15] tracking-tight md:text-[3rem]">
              {copy.title}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
              {copy.subtitle}
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Link href="/onboarding" className="btn-primary btn-primary--invite w-full sm:w-auto">
                {copy.heroCta}
              </Link>
              <a href={demoUrl} className="btn-secondary w-full sm:w-auto">
                {copy.heroSecondary}
              </a>
            </div>
          </div>

          <HeroSitePreview copy={copy} host={sampleHost} />
        </section>

        <NicheMarquee title={copy.nichesTitle} niches={copy.niches} />

        <section className="mx-auto max-w-[70rem] px-4 py-16 md:px-8" aria-labelledby="price-title">
          <div className="glass-panel-strong mx-auto flex max-w-xl flex-col items-start rounded-[2rem] p-8 md:p-16">
            <p className="section-label">{copy.priceLabel}</p>
            <h2 id="price-title" className="section-title mt-4">
              {copy.priceTitle}
            </h2>
            <p className="mt-6 flex items-baseline gap-2">
              <span className="text-[2.5rem] font-semibold tracking-tight">{copy.priceAmount}</span>
              <span className="text-base text-muted-foreground">{copy.pricePeriod}</span>
            </p>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">{copy.priceBody}</p>
            <p className="mt-2 text-sm text-muted-foreground">{copy.priceNote}</p>
            <Link href="/onboarding" className="btn-primary btn-primary--invite mt-8">
              {copy.heroCta}
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--background)_88%,transparent)]">
        <div className="mx-auto max-w-[70rem] px-4 py-14 md:px-8">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Wordmark label={copy.brandLabel} />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">{copy.footerTagline}</p>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="mt-5 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
              >
                <Mail className="size-4 text-[var(--accent)]" strokeWidth={1.7} aria-hidden />
                {CONTACT_EMAIL}
              </a>
            </div>
            <FooterColumn title={copy.footerColProduct}>
              <li>
                <Link href="/onboarding">{copy.navCta}</Link>
              </li>
              <li>
                <a href={demoUrl}>{copy.heroSecondary}</a>
              </li>
              <li>
                <a href="#price-title">{copy.priceTitle}</a>
              </li>
            </FooterColumn>
            <FooterColumn title={copy.footerColAudience}>
              {audience.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </FooterColumn>
            <FooterColumn title={copy.footerColAccount}>
              <li>
                <Link href="/auth/login">{copy.navLogin}</Link>
              </li>
              <li>
                <Link href="/auth/register">{copy.menuRegister}</Link>
              </li>
              <li>
                <Link href="/admin/calendar">{copy.menuAccount}</Link>
              </li>
            </FooterColumn>
          </div>
          <div className="mt-12 flex flex-col gap-2 border-t border-[var(--surface-border)] pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {COPYRIGHT_YEAR} {copy.brandLabel}. {copy.footerRights}
            </p>
            <p>bookslot.online</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
