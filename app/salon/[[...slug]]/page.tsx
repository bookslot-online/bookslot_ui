import { Suspense } from "react";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import { fetchStorefront, fetchWorkspaceByHost } from "@/lib/bookslot/publicApi";
import { StorefrontView } from "@/components/public/StorefrontView";
import { SalonLoadingFallback } from "@/components/salon/SalonLoadingFallback";
import { LOCALE_COOKIE } from "@/lib/i18n/localeCookie";
import { normalizeAppLocale } from "@/lib/i18n/locales";
import { SALON_SECTION_ORDER } from "@/lib/bookslot/storefrontSections";

export const instant = false;

async function SalonContent() {
  const h = await headers();
  const hostLabel = h.get("x-bookslot-host-label");
  if (!hostLabel) notFound();

  const workspace = await fetchWorkspaceByHost(hostLabel);
  if (!workspace) notFound();

  const storefront = await fetchStorefront(workspace.id);
  const jar = await cookies();
  const initialLocale = normalizeAppLocale(jar.get(LOCALE_COOKIE)?.value);
  return <StorefrontView storefront={storefront} initialLocale={initialLocale} />;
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