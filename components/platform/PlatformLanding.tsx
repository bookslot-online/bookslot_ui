"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import type { AppLocale } from "@/lib/i18n/locales";
import { platformStrings } from "@/lib/i18n/platform-strings";
import { PlatformHeader, PlatformWordmark } from "@/components/platform/PlatformHeader";
import { HeroSitePreview } from "@/components/platform/HeroSitePreview";
import { NicheMarquee } from "@/components/platform/NicheMarquee";
import { LegalFooterLinks } from "@/components/legal/LegalFooterLinks";
import { legalStrings } from "@/lib/i18n/legal-strings";
import { useAppLocale } from "@/components/providers/LocaleProvider";

const COPYRIGHT_YEAR = 2026;
const CONTACT_EMAIL = "support@bookslot.online";

const SAMPLE_HOST: Partial<Record<AppLocale, string>> = {
  uk: "vashe-imya.bookslot.online",
  ru: "vashe-imya.bookslot.online",
  cs: "vase-jmeno.bookslot.online",
  pl: "vase-jmeno.bookslot.online",
};

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-sm font-semibold">{title}</p>
      <ul className="mt-4 flex flex-col gap-2.5 text-sm text-muted-foreground">{children}</ul>
    </div>
  );
}

export function PlatformLanding({ demoUrl }: { demoUrl: string }) {
  const { locale } = useAppLocale();
  const copy = platformStrings(locale);
  const sampleHost = SAMPLE_HOST[locale] ?? "your-name.bookslot.online";
  const legal = legalStrings(locale);

  return (
    <div className="auth-mesh min-h-screen" lang={locale}>
      <PlatformHeader
        actions={
          <Link href="/onboarding" className="btn-primary btn-primary--invite invite-delay-08">
            {copy.navCta}
          </Link>
        }
      />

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
              <Link href="/onboarding" className="btn-primary btn-primary--invite invite-delay-015 w-full sm:w-auto">
                {copy.heroCta}
              </Link>
              <a
                href={demoUrl}
                className="btn-secondary w-full sm:w-auto"
                target="_blank"
                rel="noopener noreferrer"
              >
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
            <p className="mt-3 max-w-sm text-base leading-relaxed text-muted-foreground">
              <span className="font-medium tracking-tight text-foreground">{copy.priceIncluded}</span>
              <span className="mt-1.5 block">{copy.priceBody}</span>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">{copy.priceNote}</p>
            <p className="mt-1.5 text-sm text-muted-foreground">{copy.priceNoCard}</p>
            <div
              className="mt-6 w-full rounded-2xl border border-[color-mix(in_srgb,var(--accent)_28%,var(--surface-border))] bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] px-5 py-4 md:mt-8 md:px-6 md:py-5"
              role="note"
            >
              <p className="text-base font-medium tracking-tight text-foreground">{copy.priceNoticeTitle}</p>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{copy.priceTrial}</p>
            </div>
            <Link href="/onboarding" className="btn-primary btn-primary--invite invite-delay-16 mt-8">
              {copy.heroCta}
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--background)_88%,transparent)]">
        <div className="mx-auto max-w-[70rem] px-4 py-14 md:px-8">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <PlatformWordmark label={copy.brandLabel} />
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
                <a href={demoUrl} target="_blank" rel="noopener noreferrer">
                  {copy.heroSecondary}
                </a>
              </li>
              <li>
                <a href="#price-title">{copy.priceTitle}</a>
              </li>
            </FooterColumn>
            <FooterColumn title={copy.footerColAccount}>
              <li>
                <Link href="/auth/login">{copy.navLogin}</Link>
              </li>
              <li>
                <Link href="/auth/register">{copy.menuRegister}</Link>
              </li>
            </FooterColumn>
            <div>
              <p className="text-sm font-semibold">{legal.legalNavLabel}</p>
              <div className="mt-4">
                <LegalFooterLinks />
              </div>
            </div>
          </div>
          <div className="mt-12 flex flex-col gap-2 border-t border-[var(--surface-border)] pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>© {COPYRIGHT_YEAR} Bookslot</p>
            <p>
              <a href="/privacy" className="underline-offset-4 hover:underline hover:text-foreground">
                {legal.privacyTitle}
              </a>
              <span> · bookslot.online</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
