import { cookies, headers } from "next/headers";
import { PlatformLanding } from "@/components/platform/PlatformLanding";
import { readLocaleFromToken } from "@/lib/auth/jwtWorkspace";
import { demoSalonAbsoluteUrl } from "@/lib/bookslot/demoSalonUrl";
import { detectPreferredLocale } from "@/lib/i18n/detectPreferredLocale";
import { LOCALE_COOKIE } from "@/lib/i18n/localeCookie";
import { platformStrings } from "@/lib/i18n/platform-strings";

export const instant = false;

function requestOrigin(headerList: Headers): string {
  const forwardedHost = headerList.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || headerList.get("host") || "localhost:3000";
  const forwardedProto = headerList.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const proto =
    forwardedProto || (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
  return `${proto}://${host}`;
}

export default async function PlatformHomePage() {
  const jar = await cookies();
  const headerList = await headers();
  const locale = detectPreferredLocale(
    headerList.get("accept-language"),
    jar.get(LOCALE_COOKIE)?.value,
    readLocaleFromToken(jar.get("at")?.value),
  );
  const copy = platformStrings(locale);
  const demoUrl = demoSalonAbsoluteUrl(process.env.NODE_ENV ?? "development", requestOrigin(headerList));
  const year = new Date().getFullYear();

  return <PlatformLanding copy={copy} demoUrl={demoUrl} locale={locale} year={year} />;
}
