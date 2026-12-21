import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { readLocaleFromToken } from "@/lib/auth/jwtWorkspace";
import { fetchStorefront, fetchWorkspaceByHost } from "@/lib/bookslot/publicApi";
import { salonStorefrontMetadata } from "@/lib/bookslot/salonTabMetadata";
import { StorefrontView } from "@/components/public/StorefrontView";
import { HeroParserVideo } from "@/components/salon/HeroParserVideo";
import { detectPreferredLocale } from "@/lib/i18n/detectPreferredLocale";
import { LOCALE_COOKIE } from "@/lib/i18n/localeCookie";
import { salonHeroLeadVideoProps } from "@/lib/bookslot/salonHeroLead";
import { SALON_SECTION_ORDER } from "@/lib/bookslot/storefrontSections";

export const instant = false;
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  await connection();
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
  return salonStorefrontMetadata(workspace, locale);
}

/** Public salon: sections render as hero → … → footer per {@link SALON_SECTION_ORDER}. */
export default async function SalonPage() {
  void SALON_SECTION_ORDER;
  await connection();
  const h = await headers();
  const hostLabel = h.get("x-bookslot-host-label");
  if (!hostLabel) notFound();

  const workspace = await fetchWorkspaceByHost(hostLabel);
  if (!workspace) notFound();

  const storefront = await fetchStorefront(workspace.id);
  if (!storefront) notFound();

  const lead = salonHeroLeadVideoProps(storefront.workspace);
  return (
    <StorefrontView
      storefront={storefront}
      heroLead={
        lead ? (
          <HeroParserVideo
            src={lead.src}
            loop={lead.loop}
            fit={lead.fit}
          />
        ) : null
      }
    />
  );
}
