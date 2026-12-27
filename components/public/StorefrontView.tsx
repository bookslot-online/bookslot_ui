"use client";

import { useEffect, useMemo, type ReactNode } from "react";
import {
  clearSalonBrandThemeVars,
  publishSalonBrandThemeVars,
  resolveSalonAccentHex,
  workspaceBrandColors,
  type SalonBrandColors,
} from "@/lib/theme/salonAccent";
import { useTheme } from "@/lib/theme/AppThemeProvider";
import type { StorefrontPublicDto, TreatmentPublicDto, WorkspacePublicDto } from "@/lib/bookslot/types";
import { pickLocaleOverride, pickLocalized } from "@/lib/bookslot/localized";
import { isAboutEmpty } from "@/lib/bookslot/richText";
import { resolveOptionalHeroLine } from "@/lib/bookslot/heroTextStyle";
import { uiStrings } from "@/lib/i18n/ui-strings";
import { platformClaimStrings } from "@/lib/i18n/platform-claim-strings";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { BookingProvider } from "@/components/salon/booking/BookingContext";
import { BrandThemeLink } from "@/components/theme/BrandThemeLink";
import { salonIconVersion, salonMarkLetter } from "@/lib/bookslot/salonTab";
import { SalonBrandMark } from "@/components/salon/SalonBrandMark";
import { SalonHeader } from "@/components/salon/SalonHeader";
import { SalonTabBrand } from "@/components/salon/SalonTabBrand";
import { SalonHero } from "@/components/salon/SalonHero";
import { SalonServices } from "@/components/salon/SalonServices";
import { SalonContact } from "@/components/salon/SalonContact";
import { SalonAbout } from "@/components/salon/SalonAbout";
import { SalonSocialLinks } from "@/components/salon/SalonSocialLinks";
import { SalonBookingMount } from "@/components/salon/SalonBookingMount";
import type { ServiceCatalogLayoutOptions } from "@/lib/bookslot/serviceCatalogLayout";
import { uniqueAssetPaths } from "@/lib/bookslot/uniqueAssetPaths";
import { DEFAULT_BOOKING_LEAD_DAYS } from "@/lib/bookslot/bookingLeadDays";
import { legalStrings, salonFooterCopy } from "@/lib/i18n/legal-strings";
import "@/app/salon/salon.css";

function treatmentsWithPhotos(
  treatments: TreatmentPublicDto[],
  portfolio: StorefrontPublicDto["portfolio"],
): TreatmentPublicDto[] {
  const pool = uniqueAssetPaths(
    (portfolio ?? []).map((item) => item.assetPath ?? "").filter(Boolean),
  );
  return treatments.map((treatment, index) => {
    if (treatment.resultAssetPaths?.length || treatment.coverAssetPath) {
      return {
        ...treatment,
        resultAssetPaths: uniqueAssetPaths(treatment.resultAssetPaths ?? []),
      };
    }
    if (!pool.length) return treatment;
    const take = uniqueAssetPaths([pool[index % pool.length], pool[(index + 1) % pool.length]]);
    return { ...treatment, coverAssetPath: take[0], resultAssetPaths: take };
  });
}

export function StorefrontView({
  storefront,
  heroLead,
}: {
  storefront: StorefrontPublicDto;
  heroLead?: ReactNode;
}) {
  const { workspace, treatments: rawTreatments, portfolio } = storefront;
  const treatments = treatmentsWithPhotos(rawTreatments, portfolio);
  const { locale } = useAppLocale();
  const { resolvedTheme } = useTheme();
  const baseCopy = uiStrings(locale);
  const brandColors = useMemo<SalonBrandColors>(
    () => workspaceBrandColors(workspace),
    [
      workspace.accentColorHex,
      workspace.accentColorHexLight,
      workspace.accentColorHexDark,
      workspace.accentForegroundHexLight,
      workspace.accentForegroundHexDark,
    ],
  );
  const tabTheme: "light" | "dark" =
    resolvedTheme ??
    (typeof document !== "undefined" && document.documentElement.classList.contains("dark") ? "dark" : "light");
  const tabAccent = resolveSalonAccentHex(brandColors, tabTheme);
  useEffect(() => {
    const root = document.documentElement;
    publishSalonBrandThemeVars(brandColors, root);
    return () => clearSalonBrandThemeVars(root);
  }, [brandColors]);
  const title = pickLocalized(workspace.titlesByLocale, locale);
  const footer = salonFooterCopy(title, locale);
  const legal = legalStrings(locale);
  const tabTitle = title.trim() || workspace.hostLabel;
  const iconVersion = salonIconVersion(workspace.logoAssetPath, tabAccent, salonMarkLetter(tabTitle));
  const tagline = pickLocalized(workspace.taglineByLocale, locale);
  const about = pickLocalized(workspace.aboutByLocale, locale);
  const heroKicker = pickLocaleOverride(workspace.heroKickerByLocale, locale);
  const heroHint = pickLocaleOverride(workspace.heroHintByLocale, locale);
  const copy = {
    ...baseCopy,
    heroKicker: resolveOptionalHeroLine(workspace.heroKickerEnabled, heroKicker, ""),
    flowHint: resolveOptionalHeroLine(workspace.heroHintEnabled, heroHint, ""),
  };
  const bookingsEnabled = workspace.bookingsEnabled !== false;
  const unclaimed = workspace.claimStatus === "UNCLAIMED";
  const heroCopy = unclaimed ? { ...copy, flowHint: "" } : copy;
  const serviceCatalogLayout: ServiceCatalogLayoutOptions = {
    enabled: workspace.serviceCatalogEnabled,
    minCount: workspace.serviceCatalogMinCount,
    detailSize: workspace.serviceCatalogDetailSize,
  };

  return (
    <BookingProvider bookingsEnabled={bookingsEnabled} bookingPreviewOnly={unclaimed}>
      <div id="top" className="salon-page salon-brand-themed min-h-screen" lang={locale}>
        <BrandThemeLink colors={brandColors} />
        <SalonTabBrand title={tabTitle} iconVersion={iconVersion} />
        <SalonHeader
          title={title}
          logoUrl={workspace.logoAssetPath}
          copy={copy}
          showAbout={!isAboutEmpty(about)}
        />
        {!unclaimed && !bookingsEnabled ? (
          <p className="salon-container py-3 text-sm text-muted-foreground">{copy.bookingsPaused}</p>
        ) : null}

        <main>
          <SalonHero
            title={title}
            tagline={tagline || undefined}
            city={workspace.city}
            heroSrc={workspace.heroAssetPath}
            heroSources={workspace.heroAssetPaths}
            slideLayouts={workspace.heroSlideLayouts}
            heroLead={heroLead}
            copy={heroCopy}
            textMode={workspace.heroTextMode}
            textSize={workspace.heroTextSize}
            copyX={workspace.heroCopyX}
            copyY={workspace.heroCopyY}
          />
          <SalonServices
            treatments={treatments}
            locale={locale}
            copy={copy}
            defaultCurrency={workspace.defaultCurrency}
            serviceCatalogLayout={serviceCatalogLayout}
          />
          <SalonAbout title={title} about={about} copy={copy} />
          <SalonContact
            hours={workspace.weeklyHours}
            phone={workspace.phoneE164}
            addressLine={workspace.addressLine}
            city={workspace.city}
            mapsPlaceId={workspace.mapsPlaceId}
            instagram={workspace.instagramHandle}
            threads={workspace.threadsHandle}
            facebook={workspace.facebookHandle}
            tiktok={workspace.tiktokHandle}
            youtube={workspace.youtubeHandle}
            pinterest={workspace.pinterestHandle}
            telegram={workspace.telegramHandle}
            x={workspace.xHandle}
            whatsapp={workspace.whatsappHandle}
            copy={copy}
          />
        </main>

        <footer className="mt-4 border-t border-[var(--surface-border)]">
          <div className="salon-container flex flex-col gap-6 py-12 md:flex-row md:items-end md:justify-between md:py-16">
            <div>
              <p className="inline-flex items-center gap-2.5 text-base font-semibold tracking-tight">
                <SalonBrandMark title={title} logoUrl={workspace.logoAssetPath} />
                {title}
              </p>
              <SalonSocialLinks
                instagram={workspace.instagramHandle}
                threads={workspace.threadsHandle}
                facebook={workspace.facebookHandle}
                tiktok={workspace.tiktokHandle}
                youtube={workspace.youtubeHandle}
                pinterest={workspace.pinterestHandle}
                telegram={workspace.telegramHandle}
                x={workspace.xHandle}
                whatsapp={workspace.whatsappHandle}
              />
            </div>
            <div className="flex max-w-sm flex-col gap-2 text-sm text-muted-foreground">
              <p>{footer.copyright}</p>
              <p>{footer.operatorLine}</p>
              <p>
                <a href="/report" className="focus-ring rounded-sm underline-offset-4 hover:underline hover:text-foreground">
                  {legal.reportTitle}
                </a>
                {" · "}
                <a href="/terms" className="focus-ring rounded-sm underline-offset-4 hover:underline hover:text-foreground">
                  {legal.termsTitle}
                </a>
                {" · "}
                <a href="/privacy" className="focus-ring rounded-sm underline-offset-4 hover:underline hover:text-foreground">
                  {legal.privacyTitle}
                </a>
              </p>
            </div>
          </div>
        </footer>

        <SalonBookingMount
          treatments={treatments}
          workspaceId={workspace.id}
          locale={locale}
          copy={copy}
          bookingLeadDays={storefront.bookingLeadDays ?? DEFAULT_BOOKING_LEAD_DAYS}
          defaultCurrency={workspace.defaultCurrency}
          serviceCatalogLayout={serviceCatalogLayout}
          confirmBlockedHint={unclaimed ? platformClaimStrings(locale).bookingConfirmBlockedHint : undefined}
        />
      </div>
    </BookingProvider>
  );
}
