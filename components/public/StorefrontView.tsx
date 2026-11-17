"use client";

import { useMemo, useState } from "react";
import { normalizeHex, salonThemeStyle } from "@/lib/theme/salonAccent";
import type { StorefrontPublicDto } from "@/lib/bookslot/types";
import { pickLocalized } from "@/lib/bookslot/localized";
import { APP_LOCALES, type AppLocale } from "@/lib/i18n/locales";
import { uiStrings } from "@/lib/i18n/ui-strings";
import { setLocaleCookie } from "@/lib/i18n/localeCookie";
import { BookingProvider } from "@/components/salon/booking/BookingContext";
import { SalonHeader } from "@/components/salon/SalonHeader";
import { SalonHero } from "@/components/salon/SalonHero";
import { SalonServices } from "@/components/salon/SalonServices";
import { SalonGallery } from "@/components/salon/SalonGallery";
import { SalonContact } from "@/components/salon/SalonContact";
import { SalonAbout } from "@/components/salon/SalonAbout";
import { SalonMobileBar } from "@/components/salon/SalonMobileBar";
import { SalonBookingMount } from "@/components/salon/SalonBookingMount";
import "@/app/salon/salon.css";

export function StorefrontView({
  storefront,
  initialLocale = "cs",
}: {
  storefront: StorefrontPublicDto;
  initialLocale?: AppLocale;
}) {
  const { workspace, treatments, portfolio } = storefront;
  const [locale, setLocale] = useState<AppLocale>(initialLocale);
  const copy = uiStrings(locale);
  const brandAccent = normalizeHex(workspace.accentColorHex ?? "#c9a27a");
  const [accent, setAccent] = useState(brandAccent);
  const themeStyle = useMemo(() => salonThemeStyle(accent), [accent]);
  const title = pickLocalized(workspace.titlesByLocale, locale);
  const tagline = pickLocalized(workspace.taglineByLocale, locale);
  const about = pickLocalized(workspace.aboutByLocale, locale);

  function onLocale(next: AppLocale) {
    if (!APP_LOCALES.includes(next)) return;
    setLocale(next);
    setLocaleCookie(next);
  }

  return (
    <BookingProvider>
      <div style={themeStyle} className="salon-page min-h-screen bg-[var(--background)]">
        <SalonHeader
          title={title}
          logoUrl={workspace.logoAssetPath}
          locale={locale}
          setLocale={onLocale}
          copy={copy}
          brandAccent={brandAccent}
          accent={accent}
          onAccentChange={setAccent}
        />

        {/* hero */}
        <SalonHero
          title={title}
          tagline={tagline || undefined}
          city={workspace.city}
          heroSrc={workspace.heroAssetPath}
          accent={accent}
          copy={copy}
        />
        {/* services → about → gallery → contact → footer */}
        <SalonServices treatments={treatments} locale={locale} copy={copy} />
        <SalonAbout title={title} about={about} copy={copy} />
        <SalonGallery portfolio={portfolio} locale={locale} copy={copy} />
        <SalonContact
          hours={workspace.weeklyHours}
          phone={workspace.phoneE164}
          instagram={workspace.instagramHandle}
          copy={copy}
        />

        <footer className="salon-footer salon-container">
          <span className="pill-accent">{title}</span>
          <p className="mt-2 opacity-80">
            bookslot.online · {copy.footerTagline}
          </p>
        </footer>

        <SalonMobileBar
          copy={copy}
          locale={locale}
          setLocale={onLocale}
          brandAccent={brandAccent}
          accent={accent}
          onAccentChange={setAccent}
        />
        <SalonBookingMount
          treatments={treatments}
          workspaceId={workspace.id}
          locale={locale}
          copy={copy}
          bookingLeadDays={storefront.bookingLeadDays ?? 14}
        />
      </div>
    </BookingProvider>
  );
}