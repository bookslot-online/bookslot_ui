import { Suspense } from "react";
import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { readLocaleFromToken } from "@/lib/auth/jwtWorkspace";
import { fetchStorefront, fetchWorkspaceByHost } from "@/lib/bookslot/publicApi";
import { salonIconHref, salonIconVersion, salonMarkLetter, salonTabTitle } from "@/lib/bookslot/salonTab";
import { StorefrontView } from "@/components/public/StorefrontView";
import { SalonLoadingFallback } from "@/components/salon/SalonLoadingFallback";
import { detectPreferredLocale } from "@/lib/i18n/detectPreferredLocale";
import { LOCALE_COOKIE } from "@/lib/i18n/localeCookie";
import { pickLocalized } from "@/lib/bookslot/localized";
import { SALON_SECTION_ORDER } from "@/lib/bookslot/storefrontSections";

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const h = await headers();
  const hostLabel = h.get("x-bookslot-host-label");
  if (!hostLabel) return {};

  const workspace = await fetchWorkspaceByHost(hostLabel);
  if (!workspace) return {};

  const jar = await cookies();
  const locale = detectPreferredLocale(
    h.get("accept-language"),
    jar.get(LOCALE_COOKIE)?.value,
    readLocaleFromToken(jar.get("at")?.value),
  );
  const title = salonTabTitle(workspace.titlesByLocale, locale, workspace.hostLabel);
  const tagline = pickLocalized(workspace.taglineByLocale, locale).trim();
  const icon = salonIconHref(
    salonIconVersion(workspace.logoAssetPath, workspace.accentColorHex ?? "", salonMarkLetter(title)),
  );

  return {
    title,
    description: tagline || title,
    icons: {
      icon: { url: icon, type: "image/png", sizes: "256x256" },
      apple: icon,
    },
  };
}

async function SalonContent() {
  await connection();
  const h = await headers();
  const hostLabel = h.get("x-bookslot-host-label");
  if (!hostLabel) notFound();

  const workspace = await fetchWorkspaceByHost(hostLabel);
  if (!workspace) notFound();

  const storefront = await fetchStorefront(workspace.id);
  return <StorefrontView storefront={storefront} />;
}

/** Public salon: sections render as hero → … → footer per {@link SALON_SECTION_ORDER}. */
export default function SalonPage() {
  void SALON_SECTION_ORDER;
  return (
    <Suspense fallback={<SalonLoadingFallback />}>
      <SalonContent />
    </Suspense>
  );
}