"use client";

import type { UiCopy } from "@/lib/i18n/ui-strings";
import { BookslotImage } from "@/components/public/BookslotImage";
import { useBooking } from "./booking/BookingContext";

export function SalonHero({
  title,
  tagline,
  city,
  heroSrc,
  accent,
  copy,
}: {
  title: string;
  tagline?: string;
  city?: string;
  heroSrc?: string | null;
  accent: string;
  copy: UiCopy;
}) {
  const { open } = useBooking();

  return (
    <section id="top" className="salon-hero-shell" aria-labelledby="salon-name">
      <div className="salon-hero-media relative aspect-[4/5] w-full overflow-hidden md:aspect-[21/8]">
        {heroSrc ? (
          <BookslotImage src={heroSrc} alt="" className="object-cover" priority sizes="(max-width:768px) 100vw, 1280px" />
        ) : (
          <div
            className="absolute inset-0 bg-gradient-to-br from-[var(--accent)] via-[#2a211c] to-[#0f0d0b]"
            style={{ ["--accent" as string]: accent }}
          />
        )}
        <div className="salon-hero-scrim absolute inset-0" aria-hidden />
      </div>

      <div className="salon-container salon-hero-copy relative -mt-20 pb-2 md:-mt-28 md:max-w-3xl">
        <p className="salon-hero-kicker">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden />
          {copy.heroKicker}
        </p>
        <h1 id="salon-name" className="salon-hero-title text-white md:text-[var(--foreground)]">
          {title}
        </h1>
        {tagline ? (
          <p className="mt-3 max-w-xl text-base leading-relaxed text-white/90 md:text-muted-foreground">{tagline}</p>
        ) : null}
        {city ? <p className="mt-2 text-sm text-white/70 md:text-muted-foreground">{city}</p> : null}
        <div className="salon-hero-actions">
          <button type="button" className="btn-primary btn-primary--lux focus-ring" onClick={() => open()}>
            {copy.scrollToBook}
          </button>
          <a href="#services" className="btn-secondary focus-ring hidden sm:inline-flex">
            {copy.services}
          </a>
        </div>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-white/80 md:text-muted-foreground">{copy.flowHint}</p>
      </div>
    </section>
  );
}