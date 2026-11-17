"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Camera,
  Eye,
  Flower2,
  GraduationCap,
  Hand,
  Images,
  Link2,
  LogIn,
  Share2,
} from "lucide-react";
import type { AppLocale } from "@/lib/i18n/locales";
import { setLocaleCookie } from "@/lib/i18n/localeCookie";
import type { PlatformCopy } from "@/lib/i18n/platform-strings";

const STEP_ICONS = [Link2, Images, Share2] as const;
const NICHE_ICONS = [Hand, Eye, Flower2, Camera, GraduationCap] as const;

const SAMPLE_HOST: Partial<Record<AppLocale, string>> = {
  uk: "vashe-imya.bookslot.online",
  ru: "vashe-imya.bookslot.online",
  cs: "vase-jmeno.bookslot.online",
  pl: "vase-jmeno.bookslot.online",
};

function PlatformLocaleSwitch({ locale }: { locale: AppLocale }) {
  const router = useRouter();
  const options = [
    { id: "uk" as const, label: "UA", name: "Українська" },
    { id: "en" as const, label: "EN", name: "English" },
  ];

  function choose(next: "uk" | "en") {
    if (next === locale) return;
    setLocaleCookie(next);
    router.refresh();
  }

  return (
    <div className="control-pill" role="group" aria-label={locale === "uk" ? "Мова" : "Language"}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className="focus-ring cursor-pointer hover:bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)]"
          data-active={locale === option.id}
          aria-pressed={locale === option.id}
          onClick={() => choose(option.id)}
        >
          {option.label}
          <span className="sr-only"> {option.name}</span>
        </button>
      ))}
    </div>
  );
}

function Wordmark({ label }: { label: string }) {
  return (
    <Link
      href="/"
      className="focus-ring inline-flex items-center gap-2 rounded-lg text-base font-semibold tracking-tight"
    >
      <span
        className="flex size-8 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-foreground)]"
        aria-hidden
      >
        <CalendarDays className="size-4" />
      </span>
      {label}
    </Link>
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

  return (
    <div className="auth-mesh min-h-screen" lang={locale}>
      <header className="sticky top-0 z-20 border-b border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--background)_82%,transparent)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-[70rem] flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between md:px-8">
          <div className="flex items-center justify-between gap-4">
            <Wordmark label={copy.brandLabel} />
            <div className="flex items-center gap-2 sm:hidden">
              <PlatformLocaleSwitch locale={locale} />
              <Link href="/auth/login" className="btn-ghost px-2" aria-label={copy.navLogin}>
                <LogIn className="size-4" aria-hidden />
              </Link>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 sm:flex">
              <PlatformLocaleSwitch locale={locale} />
              <Link href="/auth/login" className="btn-ghost">
                {copy.navLogin}
              </Link>
            </div>
            <Link href="/onboarding" className="btn-primary w-full sm:w-auto">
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
              <Link href="/onboarding" className="btn-primary w-full sm:w-auto">
                {copy.heroCta}
              </Link>
              <a href={demoUrl} className="btn-secondary w-full sm:w-auto">
                {copy.heroSecondary}
              </a>
            </div>
          </div>

          <aside className="glass-panel-strong rounded-[2rem] p-8" aria-hidden="true">
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-[color-mix(in_srgb,var(--accent)_55%,transparent)]" />
              <span className="size-2 rounded-full bg-[var(--surface-border)]" />
              <span className="size-2 rounded-full bg-[var(--surface-border)]" />
              <span className="ml-2 truncate rounded-full border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--background)_70%,transparent)] px-4 py-2 text-xs text-muted-foreground">
                {sampleHost}
              </span>
            </div>
            <ul className="mt-8 flex flex-col gap-4">
              {copy.niches.slice(0, 3).map((name, index) => {
                const Icon = NICHE_ICONS[index] ?? Hand;
                return (
                  <li
                    key={name}
                    className="flex items-center gap-4 rounded-2xl border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--background)_70%,transparent)] px-4 py-4"
                  >
                    <Icon className="size-5 text-[var(--accent)]" />
                    <span className="text-sm font-medium">{name}</span>
                  </li>
                );
              })}
            </ul>
          </aside>
        </section>

        <section className="mx-auto max-w-[70rem] px-4 py-16 md:px-8" aria-labelledby="how-title">
          <h2 id="how-title" className="section-title">
            {copy.howTitle}
          </h2>
          <ol className="mt-8 grid list-none gap-4 md:grid-cols-3">
            {copy.howSteps.map((step, index) => {
              const Icon = STEP_ICONS[index] ?? Link2;
              return (
                <li
                  key={step.title}
                  className="glass-panel rounded-[1.5rem] p-8 transition duration-200 hover:border-[color-mix(in_srgb,var(--accent)_45%,var(--surface-border))]"
                >
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] text-[var(--accent)]">
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="mx-auto max-w-[70rem] px-4 py-16 md:px-8" aria-labelledby="niches-title">
          <h2 id="niches-title" className="section-title">
            {copy.nichesTitle}
          </h2>
          <ul className="mt-8 flex gap-4 overflow-x-auto pb-2 md:flex-wrap md:overflow-visible">
            {copy.niches.map((name, index) => {
              const Icon = NICHE_ICONS[index] ?? Hand;
              return (
                <li
                  key={name}
                  className="glass-panel flex min-w-[8.5rem] shrink-0 flex-col gap-4 rounded-2xl p-4"
                >
                  <Icon className="size-6 text-[var(--accent)]" aria-hidden />
                  <span className="text-sm font-semibold">{name}</span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="mx-auto max-w-[70rem] px-4 py-16 md:px-8" aria-labelledby="price-title">
          <div className="glass-panel-strong mx-auto flex max-w-xl flex-col items-start rounded-[2rem] p-8 md:p-16">
            <p className="section-label">MVP</p>
            <h2 id="price-title" className="section-title mt-4">
              {copy.priceTitle}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">{copy.priceBody}</p>
            <Link href="/onboarding" className="btn-primary mt-8">
              {copy.heroCta}
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--surface-border)]">
        <div className="mx-auto flex max-w-[70rem] flex-col gap-4 px-4 py-8 md:flex-row md:items-center md:justify-between md:px-8">
          <p className="text-sm font-semibold">{copy.brandLabel}</p>
          {copy.qaNote ? (
            <p className="max-w-md text-xs leading-relaxed text-muted-foreground">{copy.qaNote}</p>
          ) : null}
          <Link href="/auth/login" className="btn-ghost">
            {copy.navLogin}
          </Link>
        </div>
      </footer>
    </div>
  );
}
